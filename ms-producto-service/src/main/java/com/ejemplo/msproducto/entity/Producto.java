package com.ejemplo.msproducto.entity;

import com.ejemplo.msproducto.dto.Categoria;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Transient;
import lombok.Data;

@Entity
@Data
public class Producto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String nombre;
    private Double precio;
    private Integer categoriaId;

    @Column(length = 500)
    private String imagenUrl;

    @Transient
    private Categoria categoria;
}
