package com.ejemplo.mscompra.repository;

import com.ejemplo.mscompra.entity.Compra;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CompraRepository extends JpaRepository<Compra, Long> {
    List<Compra> findAllByOrderByFechaDescIdDesc();
}
