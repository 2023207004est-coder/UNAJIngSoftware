package com.ejemplo.mscaja.service;

import com.ejemplo.mscaja.dto.MovimientoRequest;
import com.ejemplo.mscaja.dto.SaldoResponse;
import com.ejemplo.mscaja.entity.MovimientoCaja;

import java.util.List;

public interface CajaService {
    SaldoResponse obtenerSaldo();
    List<MovimientoCaja> listarMovimientos();
    MovimientoCaja registrar(MovimientoRequest request);
}
