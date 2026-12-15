package com.ejemplo.msproveedor.repository;

import com.ejemplo.msproveedor.entity.Proveedor;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProveedorRepository extends JpaRepository<Proveedor, Integer> {
}
