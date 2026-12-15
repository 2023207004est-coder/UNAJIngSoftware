package com.ejemplo.msinventario.dto;

import lombok.Data;

@Data
public class MovimientoStockRequest {
    private Integer cantidad;
    private String nombreProducto;
}
