package com.example.sisventas.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.math.BigDecimal;
import java.util.Date;

@Data
@Entity
@Table(name = "pago_detalle")
@EqualsAndHashCode(exclude = {"reserva"})
@ToString(exclude = {"reserva"})
public class PagoDetalleEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reserva_id", nullable = false,
            foreignKey = @ForeignKey(name = "FK_pago_detalle_reserva"))
    @NotNull(message = "La reserva no puede ser nula")
    private ReservaEntity reserva;

    @NotNull(message = "El monto no puede ser nulo")
    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal monto;

    @Enumerated(EnumType.STRING)
    @Column(name = "metodo_pago", nullable = false, length = 30)
    private MetodoPago metodoPago;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_pago", nullable = false, length = 20)
    private EstadoPago estadoPago = EstadoPago.PENDIENTE;

    @Column(name = "fecha_pago")
    @Temporal(TemporalType.TIMESTAMP)
    private Date fechaPago;

    @Column(name = "numero_transaccion", length = 100)
    private String numeroTransaccion;

    @Column(length = 500)
    private String notas;

    @Column(name = "fecha_creacion", nullable = false)
    private Date fechaCreacion;

    @Column(name = "fecha_actualizacion")
    private Date fechaActualizacion;

    @PrePersist
    public void prePersist() {
        this.fechaCreacion = new Date();
        this.fechaActualizacion = new Date();
    }

    @PreUpdate
    public void preUpdate() {
        this.fechaActualizacion = new Date();
    }

    public enum MetodoPago {
        EFECTIVO,
        TARJETA_CREDITO,
        TARJETA_DEBITO,
        TRANSFERENCIA_BANCARIA,
        YAPE,
        PAYPAL
    }

    public enum EstadoPago {
        PENDIENTE,
        EN_PROCESO,
        PAGADO,
        RECHAZADO,
        REEMBOLSADO
    }
}




