package com.ejemplo.msventa.entity;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "ventas")
@Data
public class Venta {
    @Id
    private String id;
    private Integer clienteId;
    private String clienteNombre;
    private String metodoPago;
    private Double total;
    private String estado;
    private LocalDateTime fecha;
    private List<DetalleVenta> detalles = new ArrayList<>();
}
