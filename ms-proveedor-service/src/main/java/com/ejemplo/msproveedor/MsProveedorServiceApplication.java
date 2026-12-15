package com.ejemplo.msproveedor;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@OpenAPIDefinition(info = @Info(title = "API Proveedor", version = "1.0", description = "Microservicio de proveedores"))
public class MsProveedorServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(MsProveedorServiceApplication.class, args);
    }
}
