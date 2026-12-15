package com.ejemplo.msinventario.repository;

import com.ejemplo.msinventario.entity.Inventario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface InventarioRepository extends JpaRepository<Inventario, Integer> {
    Optional<Inventario> findByProductoId(Integer productoId);

    @Query("select i from Inventario i where i.stock <= i.stockMinimo order by i.stock asc")
    List<Inventario> findAlertas();
}
