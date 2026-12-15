package com.ejemplo.msventa.service.impl;

import com.ejemplo.msventa.dto.DetalleRequest;
import com.ejemplo.msventa.dto.VentaRequest;
import com.ejemplo.msventa.entity.DetalleVenta;
import com.ejemplo.msventa.entity.Venta;
import com.ejemplo.msventa.feign.CajaFeign;
import com.ejemplo.msventa.feign.InventarioFeign;
import com.ejemplo.msventa.repository.VentaRepository;
import com.ejemplo.msventa.service.SoporteOrquestacion;
import com.ejemplo.msventa.service.VentaService;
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
public class VentaServiceImpl implements VentaService {
    private final VentaRepository ventaRepository;
    private final CajaFeign cajaFeign;
    private final InventarioFeign inventarioFeign;

    @Override
    public List<Venta> listar() {
        return ventaRepository.findAllByOrderByFechaDesc();
    }

    @Override
    public Optional<Venta> buscarPorId(String id) {
        return ventaRepository.findById(id);
    }

    @Override
    public Venta registrar(VentaRequest request) {
        if (request == null || request.getClienteId() == null) {
            throw new IllegalArgumentException("Debe seleccionar un cliente");
        }
        if (request.getMetodoPago() == null || request.getMetodoPago().isBlank()) {
            throw new IllegalArgumentException("Debe indicar el metodo de pago");
        }
        SoporteOrquestacion.validarDetalles(request.getDetalles());
        double total = SoporteOrquestacion.calcularTotal(request.getDetalles());
        String clienteNombre = request.getClienteNombre() != null && !request.getClienteNombre().isBlank()
                ? request.getClienteNombre()
                : "Cliente " + request.getClienteId();
        String referencia = "V-" + System.currentTimeMillis();

        boolean cajaAcreditada = false;
        List<DetalleRequest> descontados = new ArrayList<>();
        try {
            // 1. La venta disminuye el inventario (salida con validacion de stock)
            for (DetalleRequest d : request.getDetalles()) {
                inventarioFeign.salida(d.getProductoId(),
                        SoporteOrquestacion.stock(d.getCantidad(), d.getNombreProducto()));
                descontados.add(d);
            }

            // 2. La venta aumenta la caja (ingreso)
            cajaFeign.registrarMovimiento(SoporteOrquestacion.movimiento(
                    "INGRESO", total, "Ingreso por venta a " + clienteNombre, referencia));
            cajaAcreditada = true;

            // 3. Guardar la venta
            Venta venta = new Venta();
            venta.setClienteId(request.getClienteId());
            venta.setClienteNombre(clienteNombre);
            venta.setMetodoPago(request.getMetodoPago().trim().toUpperCase());
            venta.setTotal(total);
            venta.setEstado("REGISTRADA");
            venta.setFecha(LocalDateTime.now());
            List<DetalleVenta> detalles = new ArrayList<>();
            for (DetalleRequest d : request.getDetalles()) {
                DetalleVenta detalle = new DetalleVenta();
                detalle.setProductoId(d.getProductoId());
                detalle.setNombreProducto(d.getNombreProducto() != null ? d.getNombreProducto() : "Producto " + d.getProductoId());
                detalle.setCantidad(d.getCantidad());
                detalle.setPrecioUnitario(SoporteOrquestacion.redondear(d.getPrecioUnitario()));
                detalle.setSubtotal(SoporteOrquestacion.redondear(d.getCantidad() * d.getPrecioUnitario()));
                detalles.add(detalle);
            }
            venta.setDetalles(detalles);
            return ventaRepository.save(venta);
        } catch (Exception ex) {
            log.warn("Error al registrar venta {}: {}", referencia, ex.getMessage());
            compensar(descontados, cajaAcreditada, total, referencia);
            throw SoporteOrquestacion.traducir(ex, "venta");
        }
    }

    private void compensar(List<DetalleRequest> descontados, boolean cajaAcreditada, double total, String referencia) {
        if (cajaAcreditada) {
            try {
                cajaFeign.registrarMovimiento(SoporteOrquestacion.movimiento(
                        "EGRESO", total, "Reversion de venta " + referencia, "REV-" + referencia));
            } catch (Exception e) {
                log.error("No se pudo revertir el ingreso de caja {}: {}", referencia, e.getMessage());
            }
        }
        for (int i = descontados.size() - 1; i >= 0; i--) {
            DetalleRequest d = descontados.get(i);
            try {
                inventarioFeign.entrada(d.getProductoId(),
                        SoporteOrquestacion.stock(d.getCantidad(), d.getNombreProducto()));
            } catch (Exception e) {
                log.error("No se pudo revertir el stock del producto {}: {}", d.getProductoId(), e.getMessage());
            }
        }
    }
}
