package com.ejemplo.mscompra.dto;

import lombok.Data;

@Data
public class DetalleRequest {
    private Integer productoId;
    private String nombreProducto;
    private Integer cantidad;
    private Double precioUnitario;
}
