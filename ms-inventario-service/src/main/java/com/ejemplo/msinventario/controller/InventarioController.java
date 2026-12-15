package com.ejemplo.msinventario.controller;

import com.ejemplo.msinventario.dto.MovimientoStockRequest;
import com.ejemplo.msinventario.entity.Inventario;
import com.ejemplo.msinventario.service.InventarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/inventario")
@RequiredArgsConstructor
public class InventarioController {
    private final InventarioService inventarioService;

    @GetMapping
    public ResponseEntity<List<Inventario>> listar() {
        return ResponseEntity.ok(inventarioService.listar());
    }

    @GetMapping("/alertas")
    public ResponseEntity<List<Inventario>> alertas() {
        return ResponseEntity.ok(inventarioService.alertas());
    }

    @GetMapping("/producto/{productoId}")
    public ResponseEntity<Inventario> buscarPorProducto(@PathVariable Integer productoId) {
        return inventarioService.buscarPorProducto(productoId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Inventario> buscar(@PathVariable Integer id) {
        return inventarioService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Inventario> guardar(@RequestBody Inventario inventario) {
        return ResponseEntity.ok(inventarioService.guardar(inventario));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Inventario> actualizar(@PathVariable Integer id, @RequestBody Inventario inventario) {
        return ResponseEntity.ok(inventarioService.actualizar(id, inventario));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        inventarioService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/producto/{productoId}/entrada")
    public ResponseEntity<Inventario> entrada(@PathVariable Integer productoId,
                                              @RequestBody MovimientoStockRequest request) {
        return ResponseEntity.ok(inventarioService.entrada(productoId, request));
    }

    @PostMapping("/producto/{productoId}/salida")
    public ResponseEntity<Inventario> salida(@PathVariable Integer productoId,
                                             @RequestBody MovimientoStockRequest request) {
        return ResponseEntity.ok(inventarioService.salida(productoId, request));
    }
}
