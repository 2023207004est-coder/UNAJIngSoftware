package com.ejemplo.msventa.entity;

import lombok.Data;

@Data
public class DetalleVenta {
    private Integer productoId;
    private String nombreProducto;
    private Integer cantidad;
    private Double precioUnitario;
    private Double subtotal;
}
