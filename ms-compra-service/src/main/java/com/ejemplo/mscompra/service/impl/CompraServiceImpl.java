package com.ejemplo.mscompra.service.impl;

import com.ejemplo.mscompra.dto.CompraRequest;
import com.ejemplo.mscompra.dto.DetalleRequest;
import com.ejemplo.mscompra.entity.Compra;
import com.ejemplo.mscompra.entity.DetalleCompra;
import com.ejemplo.mscompra.exception.ServicioNoDisponibleException;
import com.ejemplo.mscompra.feign.CajaFeign;
import com.ejemplo.mscompra.feign.InventarioFeign;
import com.ejemplo.mscompra.repository.CompraRepository;
import com.ejemplo.mscompra.service.CompraService;
import com.ejemplo.mscompra.service.SoporteOrquestacion;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CompraServiceImpl implements CompraService {
    private final CompraRepository compraRepository;
    private final CajaFeign cajaFeign;
    private final InventarioFeign inventarioFeign;

    @Override
    public List<Compra> listar() {
        return compraRepository.findAllByOrderByFechaDescIdDesc();
    }

    @Override
    public Optional<Compra> buscarPorId(Long id) {
        return compraRepository.findById(id);
    }

    @Override
    public Compra registrar(CompraRequest request) {
        if (request == null || request.getProveedorId() == null) {
            throw new IllegalArgumentException("Debe seleccionar un proveedor");
        }
        if (request.getMetodoPago() == null || request.getMetodoPago().isBlank()) {
            throw new IllegalArgumentException("Debe indicar el metodo de pago");
        }
        SoporteOrquestacion.validarDetalles(request.getDetalles());
        double total = SoporteOrquestacion.calcularTotal(request.getDetalles());
        String proveedorNombre = request.getProveedorNombre() != null && !request.getProveedorNombre().isBlank()
                ? request.getProveedorNombre()
                : "Proveedor " + request.getProveedorId();
        String referencia = "C-" + System.currentTimeMillis();

        boolean cajaDebitada = false;
        List<DetalleRequest> inventariados = new ArrayList<>();
        try {
            // 1. La compra disminuye la caja (egreso)
            cajaFeign.registrarMovimiento(SoporteOrquestacion.movimiento(
                    "EGRESO", total, "Egreso por compra a " + proveedorNombre, referencia));
            cajaDebitada = true;

            // 2. La compra aumenta el inventario (entrada)
            for (DetalleRequest d : request.getDetalles()) {
                inventarioFeign.entrada(d.getProductoId(),
                        SoporteOrquestacion.stock(d.getCantidad(), d.getNombreProducto()));
                inventariados.add(d);
            }

            // 3. Guardar la compra
            Compra compra = new Compra();
            compra.setProveedorId(request.getProveedorId());
            compra.setProveedorNombre(proveedorNombre);
            compra.setMetodoPago(request.getMetodoPago().trim().toUpperCase());
            compra.setTotal(total);
            compra.setEstado("REGISTRADA");
            compra.setFecha(LocalDateTime.now());
            List<DetalleCompra> detalles = new ArrayList<>();
            for (DetalleRequest d : request.getDetalles()) {
                DetalleCompra detalle = new DetalleCompra();
                detalle.setProductoId(d.getProductoId());
                detalle.setNombreProducto(d.getNombreProducto() != null ? d.getNombreProducto() : "Producto " + d.getProductoId());
                detalle.setCantidad(d.getCantidad());
                detalle.setPrecioUnitario(SoporteOrquestacion.redondear(d.getPrecioUnitario()));
                detalle.setSubtotal(SoporteOrquestacion.redondear(d.getCantidad() * d.getPrecioUnitario()));
                detalles.add(detalle);
            }
            compra.setDetalles(detalles);
            return compraRepository.save(compra);
        } catch (Exception ex) {
            log.warn("Error al registrar compra {}: {}", referencia, ex.getMessage());
            compensar(inventariados, cajaDebitada, total, referencia);
            throw SoporteOrquestacion.traducir(ex, "compra");
        }
    }

    private void compensar(List<DetalleRequest> inventariados, boolean cajaDebitada, double total, String referencia) {
        for (int i = inventariados.size() - 1; i >= 0; i--) {
            DetalleRequest d = inventariados.get(i);
            try {
                inventarioFeign.salida(d.getProductoId(),
                        SoporteOrquestacion.stock(d.getCantidad(), d.getNombreProducto()));
            } catch (Exception e) {
                log.error("No se pudo revertir el stock del producto {}: {}", d.getProductoId(), e.getMessage());
            }
        }
        if (cajaDebitada) {
            try {
                cajaFeign.registrarMovimiento(SoporteOrquestacion.movimiento(
                        "INGRESO", total, "Reversion de compra " + referencia, "REV-" + referencia));
            } catch (Exception e) {
                log.error("No se pudo revertir el egreso de caja {}: {}", referencia, e.getMessage());
            }
        }
    }
}
