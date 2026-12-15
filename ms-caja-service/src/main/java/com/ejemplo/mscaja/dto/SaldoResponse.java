package com.ejemplo.mscaja.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SaldoResponse {
    private Double saldo;
    private Double totalIngresos;
    private Double totalEgresos;
}
