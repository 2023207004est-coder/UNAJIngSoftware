package com.ejemplo.msinventario.service.impl;

import com.ejemplo.msinventario.dto.MovimientoStockRequest;
import com.ejemplo.msinventario.entity.Inventario;
import com.ejemplo.msinventario.exception.ReglaNegocioException;
import com.ejemplo.msinventario.repository.InventarioRepository;
import com.ejemplo.msinventario.service.InventarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class InventarioServiceImpl implements InventarioService {
    private final InventarioRepository inventarioRepository;

    @Override
    public List<Inventario> listar() {
        return inventarioRepository.findAll();
    }

    @Override
    public Optional<Inventario> buscarPorId(Integer id) {
        return inventarioRepository.findById(id);
    }

    @Override
    public Optional<Inventario> buscarPorProducto(Integer productoId) {
        return inventarioRepository.findByProductoId(productoId);
    }

    @Override
    public Inventario guardar(Inventario inventario) {
        if (inventario.getProductoId() == null) {
            throw new IllegalArgumentException("El productoId es obligatorio");
        }
        if (inventario.getStock() != null && inventario.getStock() < 0) {
            throw new IllegalArgumentException("El stock no puede ser negativo");
        }
        if (inventario.getStock() == null) {
            inventario.setStock(0);
        }
        if (inventario.getStockMinimo() == null) {
            inventario.setStockMinimo(3);
        }
        Optional<Inventario> existente = inventarioRepository.findByProductoId(inventario.getProductoId());
        if (existente.isPresent()) {
            Inventario actual = existente.get();
            actual.setNombreProducto(inventario.getNombreProducto());
            actual.setStock(inventario.getStock());
            actual.setStockMinimo(inventario.getStockMinimo());
            actual.setActualizadoEn(LocalDateTime.now());
            return inventarioRepository.save(actual);
        }
        inventario.setActualizadoEn(LocalDateTime.now());
        return inventarioRepository.save(inventario);
    }

    @Override
    public Inventario actualizar(Integer id, Inventario inventario) {
        Inventario actual = inventarioRepository.findById(id)
                .orElseThrow(() -> new ReglaNegocioException("Registro de inventario no encontrado"));
        if (inventario.getNombreProducto() != null) {
            actual.setNombreProducto(inventario.getNombreProducto());
        }
        if (inventario.getStock() != null) {
            if (inventario.getStock() < 0) {
                throw new IllegalArgumentException("El stock no puede ser negativo");
            }
            actual.setStock(inventario.getStock());
        }
        if (inventario.getStockMinimo() != null) {
            if (inventario.getStockMinimo() < 0) {
                throw new IllegalArgumentException("El stock minimo no puede ser negativo");
            }
            actual.setStockMinimo(inventario.getStockMinimo());
        }
        actual.setActualizadoEn(LocalDateTime.now());
        return inventarioRepository.save(actual);
    }

    @Override
    public void eliminar(Integer id) {
        inventarioRepository.deleteById(id);
    }

    @Override
    public Inventario entrada(Integer productoId, MovimientoStockRequest request) {
        int cantidad = validarCantidad(request);
        Inventario inventario = inventarioRepository.findByProductoId(productoId).orElseGet(() -> {
            Inventario nuevo = new Inventario();
            nuevo.setProductoId(productoId);
            nuevo.setNombreProducto(request.getNombreProducto() != null ? request.getNombreProducto() : "Producto " + productoId);
            nuevo.setStock(0);
            nuevo.setStockMinimo(3);
            return nuevo;
        });
        if (request.getNombreProducto() != null && !request.getNombreProducto().isBlank()) {
            inventario.setNombreProducto(request.getNombreProducto());
        }
        inventario.setStock(inventario.getStock() + cantidad);
        inventario.setActualizadoEn(LocalDateTime.now());
        return inventarioRepository.save(inventario);
    }

    @Override
    public Inventario salida(Integer productoId, MovimientoStockRequest request) {
        int cantidad = validarCantidad(request);
        Inventario inventario = inventarioRepository.findByProductoId(productoId)
                .orElseThrow(() -> new ReglaNegocioException("No hay stock registrado para el producto seleccionado"));
        if (inventario.getStock() < cantidad) {
            throw new ReglaNegocioException("Stock insuficiente para " + inventario.getNombreProducto()
                    + ": disponible " + inventario.getStock() + ", solicitado " + cantidad);
        }
        inventario.setStock(inventario.getStock() - cantidad);
        inventario.setActualizadoEn(LocalDateTime.now());
        return inventarioRepository.save(inventario);
    }

    @Override
    public List<Inventario> alertas() {
        return inventarioRepository.findAlertas();
    }

    private int validarCantidad(MovimientoStockRequest request) {
        if (request == null || request.getCantidad() == null || request.getCantidad() <= 0) {
            throw new IllegalArgumentException("La cantidad debe ser mayor a 0");
        }
        return request.getCantidad();
    }
}
