package com.ejemplo.mscaja.controller;

import com.ejemplo.mscaja.dto.MovimientoRequest;
import com.ejemplo.mscaja.dto.SaldoResponse;
import com.ejemplo.mscaja.entity.MovimientoCaja;
import com.ejemplo.mscaja.service.CajaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/caja")
@RequiredArgsConstructor
public class CajaController {
    private final CajaService cajaService;

    @GetMapping("/saldo")
    public ResponseEntity<SaldoResponse> saldo() {
        return ResponseEntity.ok(cajaService.obtenerSaldo());
    }

    @GetMapping("/movimientos")
    public ResponseEntity<List<MovimientoCaja>> movimientos() {
        return ResponseEntity.ok(cajaService.listarMovimientos());
    }

    @PostMapping("/movimientos")
    public ResponseEntity<MovimientoCaja> registrar(@RequestBody MovimientoRequest request) {
        return ResponseEntity.ok(cajaService.registrar(request));
    }
}
