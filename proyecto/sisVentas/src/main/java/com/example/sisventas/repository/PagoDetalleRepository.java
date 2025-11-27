package com.example.sisventas.repository;

import com.example.sisventas.entity.PagoDetalleEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PagoDetalleRepository extends JpaRepository<PagoDetalleEntity, Long> {
    List<PagoDetalleEntity> findByReservaId(Long reservaId);

    Optional<PagoDetalleEntity> findByReservaIdAndEstadoPago(Long reservaId, PagoDetalleEntity.EstadoPago estadoPago);
}





