package com.ejemplo.mscompra.service;

import com.ejemplo.mscompra.dto.CompraRequest;
import com.ejemplo.mscompra.entity.Compra;

import java.util.List;
import java.util.Optional;

public interface CompraService {
    List<Compra> listar();
    Optional<Compra> buscarPorId(Long id);
    Compra registrar(CompraRequest request);
}
