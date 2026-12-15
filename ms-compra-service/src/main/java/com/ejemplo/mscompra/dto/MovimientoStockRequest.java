package com.ejemplo.mscompra.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MovimientoStockRequest {
    private Integer cantidad;
    private String nombreProducto;
}
