package com.ejemplo.msventa.feign;

import com.ejemplo.msventa.dto.MovimientoRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "ms-caja-service", path = "/caja")
public interface CajaFeign {
    @PostMapping("/movimientos")
    Object registrarMovimiento(@RequestBody MovimientoRequest request);
}
