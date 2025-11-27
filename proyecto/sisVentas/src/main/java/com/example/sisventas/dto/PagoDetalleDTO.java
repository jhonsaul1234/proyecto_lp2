package com.example.sisventas.dto;

import com.example.sisventas.entity.PagoDetalleEntity;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.Date;

@Data
@Getter
@Setter
public class PagoDetalleDTO {
    private Long id;
    
    @NotNull(message = "La reserva no puede ser nula")
    private Long reservaId;

    @NotNull(message = "El monto no puede ser nulo")
    private BigDecimal monto;

    private PagoDetalleEntity.MetodoPago metodoPago;

    private PagoDetalleEntity.EstadoPago estadoPago = PagoDetalleEntity.EstadoPago.PENDIENTE;

    private Date fechaPago;

    private String numeroTransaccion;

    private String notas;

    private Date fechaCreacion;
    private Date fechaActualizacion;
}





