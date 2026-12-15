package com.ejemplo.msventa.dto;

import lombok.Data;

import java.util.List;

@Data
public class VentaRequest {
    private Integer clienteId;
    private String clienteNombre;
    private String metodoPago;
    private List<DetalleRequest> detalles;
}
