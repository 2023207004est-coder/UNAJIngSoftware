package com.ejemplo.msventa.service;

import com.ejemplo.msventa.dto.VentaRequest;
import com.ejemplo.msventa.entity.Venta;

import java.util.List;
import java.util.Optional;

public interface VentaService {
    List<Venta> listar();
    Optional<Venta> buscarPorId(String id);
    Venta registrar(VentaRequest request);
}
