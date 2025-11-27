package com.example.sisventas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.Date;

@Data
@Setter
@Getter
public class CanchaDTO {
    private Long id;

    @NotNull(message = "El nombre de la cancha no puede ser nulo")
    @Size(min = 3, max = 100, message = "El nombre debe tener entre 3 y 100 caracteres")
    private String nombre;

    @Size(max = 50, message = "El tipo no puede exceder 50 caracteres")
    private String tipo;

    @Size(max = 200, message = "La ubicación no puede exceder 200 caracteres")
    private String ubicacion;

    @Size(max = 500, message = "La descripción no puede exceder 500 caracteres")
    private String descripcion;

    private Integer capacidadJugadores;

    private BigDecimal precioPorHora;

    private Boolean disponible;

    private String imagenUri;

    private Date fechaCreacion;
    private Date fechaModificacion;
}





