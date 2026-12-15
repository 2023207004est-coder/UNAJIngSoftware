package com.ejemplo.mscompra.service;

import com.ejemplo.mscompra.dto.DetalleRequest;
import com.ejemplo.mscompra.dto.MovimientoRequest;
import com.ejemplo.mscompra.dto.MovimientoStockRequest;
import com.ejemplo.mscompra.exception.ReglaNegocioException;
import com.ejemplo.mscompra.exception.ServicioNoDisponibleException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import feign.FeignException;

public final class SoporteOrquestacion {
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private SoporteOrquestacion() {
    }

    public static double redondear(double valor) {
        return Math.round(valor * 100.0) / 100.0;
    }

    public static void validarDetalles(java.util.List<DetalleRequest> detalles) {
        if (detalles == null || detalles.isEmpty()) {
            throw new IllegalArgumentException("Debe agregar al menos un producto");
        }
        for (DetalleRequest d : detalles) {
            if (d.getProductoId() == null) {
                throw new IllegalArgumentException("El producto es obligatorio en cada detalle");
            }
            if (d.getCantidad() == null || d.getCantidad() <= 0) {
                throw new IllegalArgumentException("La cantidad debe ser mayor a 0");
            }
            if (d.getPrecioUnitario() == null || d.getPrecioUnitario() <= 0) {
                throw new IllegalArgumentException("El precio unitario debe ser mayor a 0");
            }
        }
    }

    public static double calcularTotal(java.util.List<DetalleRequest> detalles) {
        double total = 0;
        for (DetalleRequest d : detalles) {
            total += redondear(d.getCantidad() * d.getPrecioUnitario());
        }
        return redondear(total);
    }

    public static MovimientoRequest movimiento(String tipo, double monto, String concepto, String referencia) {
        return new MovimientoRequest(tipo, redondear(monto), concepto, referencia);
    }

    public static MovimientoStockRequest stock(int cantidad, String nombreProducto) {
        return new MovimientoStockRequest(cantidad, nombreProducto);
    }

    public static RuntimeException traducir(Exception ex, String operacion) {
        Throwable actual = ex;
        for (int i = 0; actual != null && i < 8; i++) {
            if (actual instanceof ReglaNegocioException regla) {
                return regla;
            }
            if (actual instanceof IllegalArgumentException argumento) {
                return argumento;
            }
            if (actual instanceof FeignException fe) {
                String mensaje = extraerMensaje(fe);
                if (mensaje != null) {
                    return new ReglaNegocioException(mensaje);
                }
                if (fe.status() == 409) {
                    return new ReglaNegocioException("La operacion fue rechazada por una regla de negocio");
                }
            }
            actual = actual.getCause();
        }
        return new ServicioNoDisponibleException(
                "No se pudo completar la " + operacion + ": un servicio requerido no esta disponible. Se revirtieron los cambios.");
    }

    private static String extraerMensaje(FeignException fe) {
        try {
            String body = fe.contentUTF8();
            if (body != null && body.contains("mensaje")) {
                JsonNode nodo = MAPPER.readTree(body);
                JsonNode mensaje = nodo.get("mensaje");
                return mensaje != null && !mensaje.isNull() ? mensaje.asText() : null;
            }
        } catch (Exception ignored) {
            // sin cuerpo JSON
        }
        return null;
    }
}
