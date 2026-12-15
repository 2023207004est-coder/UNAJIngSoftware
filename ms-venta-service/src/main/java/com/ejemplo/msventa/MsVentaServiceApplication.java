package com.ejemplo.msventa;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients
@OpenAPIDefinition(info = @Info(title = "API Venta", version = "1.0", description = "Microservicio de ventas (MongoDB) con orquestacion hacia inventario y caja"))
public class MsVentaServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(MsVentaServiceApplication.class, args);
    }
}
