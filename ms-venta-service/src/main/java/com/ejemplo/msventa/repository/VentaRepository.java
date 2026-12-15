package com.ejemplo.msventa.repository;

import com.ejemplo.msventa.entity.Venta;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface VentaRepository extends MongoRepository<Venta, String> {
    List<Venta> findAllByOrderByFechaDesc();
}
