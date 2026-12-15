package com.ejemplo.mscaja.service.impl;

import com.ejemplo.mscaja.dto.MovimientoRequest;
import com.ejemplo.mscaja.dto.SaldoResponse;
import com.ejemplo.mscaja.entity.MovimientoCaja;
import com.ejemplo.mscaja.exception.ReglaNegocioException;
import com.ejemplo.mscaja.repository.MovimientoCajaRepository;
import com.ejemplo.mscaja.service.CajaService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CajaServiceImpl implements CajaService {
    private final MovimientoCajaRepository movimientoRepository;

    @Override
    public SaldoResponse obtenerSaldo() {
        double ingresos = redondear(movimientoRepository.sumarPorTipo("INGRESO"));
        double egresos = redondear(movimientoRepository.sumarPorTipo("EGRESO"));
        return new SaldoResponse(redondear(ingresos - egresos), ingresos, egresos);
    }

    @Override
    public List<MovimientoCaja> listarMovimientos() {
        return movimientoRepository.findAllByOrderByFechaDescIdDesc();
    }

    @Override
    public MovimientoCaja registrar(MovimientoRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("El movimiento es obligatorio");
        }
        String tipo = request.getTipo() == null ? "" : request.getTipo().trim().toUpperCase();
        if (!tipo.equals("INGRESO") && !tipo.equals("EGRESO")) {
            throw new IllegalArgumentException("Tipo de movimiento invalido: use INGRESO o EGRESO");
        }
        if (request.getMonto() == null || request.getMonto() <= 0) {
            throw new IllegalArgumentException("El monto debe ser mayor a 0");
        }
        double monto = redondear(request.getMonto());
        if (tipo.equals("EGRESO")) {
            SaldoResponse saldo = obtenerSaldo();
            if (saldo.getSaldo() + 0.0001 < monto) {
                throw new ReglaNegocioException(String.format(
                        "Saldo insuficiente en caja: disponible S/ %.2f, requerido S/ %.2f",
                        saldo.getSaldo(), monto));
            }
        }
        if (request.getConcepto() == null || request.getConcepto().isBlank()) {
            request.setConcepto(tipo.equals("INGRESO") ? "Ingreso" : "Egreso");
        }
        MovimientoCaja movimiento = new MovimientoCaja();
        movimiento.setTipo(tipo);
        movimiento.setMonto(monto);
        movimiento.setConcepto(request.getConcepto());
        movimiento.setReferencia(request.getReferencia());
        movimiento.setFecha(LocalDateTime.now());
        return movimientoRepository.save(movimiento);
    }

    private double redondear(Double valor) {
        if (valor == null) {
            return 0.0;
        }
        return Math.round(valor * 100.0) / 100.0;
    }
}
