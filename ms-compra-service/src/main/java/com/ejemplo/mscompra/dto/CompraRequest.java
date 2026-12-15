package com.ejemplo.mscompra.dto;

import lombok.Data;

import java.util.List;

@Data
public class CompraRequest {
    private Integer proveedorId;
    private String proveedorNombre;
    private String metodoPago;
    private List<DetalleRequest> detalles;
}
