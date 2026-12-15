package com.ejemplo.mscompra.controller;

import com.ejemplo.mscompra.dto.CompraRequest;
import com.ejemplo.mscompra.entity.Compra;
import com.ejemplo.mscompra.service.CompraService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/compra")
@RequiredArgsConstructor
public class CompraController {
    private final CompraService compraService;

    @GetMapping
    public ResponseEntity<List<Compra>> listar() {
        return ResponseEntity.ok(compraService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Compra> buscar(@PathVariable Long id) {
        return compraService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Compra> registrar(@RequestBody CompraRequest request) {
        return ResponseEntity.ok(compraService.registrar(request));
    }
}
