package com.ejemplo.mscompra.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MovimientoRequest {
    private String tipo;
    private Double monto;
    private String concepto;
    private String referencia;
}
