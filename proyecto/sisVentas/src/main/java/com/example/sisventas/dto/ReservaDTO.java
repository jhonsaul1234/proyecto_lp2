package com.example.sisventas.dto;

import com.example.sisventas.entity.ReservaEntity;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Date;

@Data
@Getter
@Setter
public class ReservaDTO {

    private Long id;

    @NotNull(message = "El usuario no puede ser nulo")
    private Long usuarioId;

    @NotNull(message = "La cancha no puede ser nula")
    private Long canchaId;

    @NotNull(message = "La fecha no puede ser nula")
    private LocalDate fecha;

    @NotNull(message = "La hora de inicio no puede ser nula")
    private LocalTime horaInicio;

    @NotNull(message = "La hora de fin no puede ser nula")
    private LocalTime horaFin;

    private ReservaEntity.EstadoReserva estado = ReservaEntity.EstadoReserva.PENDIENTE;

    @NotNull(message = "El precio total no puede ser nulo")
    private BigDecimal precioTotal;

    private String notas;

    // Campos adicionales para mostrar información relacionada
    private String nombreUsuario;
    private String emailUsuario;
    private String nombreCancha;
    private String tipoCancha;
    private String ubicacionCancha;

    private Date fechaCreacion;
    private Date fechaActualizacion;
}





