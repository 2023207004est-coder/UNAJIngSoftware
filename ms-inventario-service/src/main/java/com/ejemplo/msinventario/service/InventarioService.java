package com.ejemplo.msinventario.service;

import com.ejemplo.msinventario.dto.MovimientoStockRequest;
import com.ejemplo.msinventario.entity.Inventario;

import java.util.List;
import java.util.Optional;

public interface InventarioService {
    List<Inventario> listar();
    Optional<Inventario> buscarPorId(Integer id);
    Optional<Inventario> buscarPorProducto(Integer productoId);
    Inventario guardar(Inventario inventario);
    Inventario actualizar(Integer id, Inventario inventario);
    void eliminar(Integer id);
    Inventario entrada(Integer productoId, MovimientoStockRequest request);
    Inventario salida(Integer productoId, MovimientoStockRequest request);
    List<Inventario> alertas();
}
