package com.ejemplo.mscompra.feign;

import com.ejemplo.mscompra.dto.MovimientoStockRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "ms-inventario-service", path = "/inventario")
public interface InventarioFeign {
    @PostMapping("/producto/{productoId}/entrada")
    Object entrada(@PathVariable("productoId") Integer productoId, @RequestBody MovimientoStockRequest request);

    @PostMapping("/producto/{productoId}/salida")
    Object salida(@PathVariable("productoId") Integer productoId, @RequestBody MovimientoStockRequest request);
}
