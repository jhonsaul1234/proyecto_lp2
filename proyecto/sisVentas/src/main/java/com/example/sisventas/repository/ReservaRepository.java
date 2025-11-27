package com.example.sisventas.repository;

import com.example.sisventas.entity.ReservaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ReservaRepository extends JpaRepository<ReservaEntity, Long> {
    List<ReservaEntity> findByUsuarioId(Long usuarioId);

    List<ReservaEntity> findByCanchaId(Long canchaId);

    @Query("SELECT r FROM ReservaEntity r WHERE r.cancha.id = :canchaId AND r.fecha = :fecha AND r.estado != 'CANCELADA'")
    List<ReservaEntity> findReservasActivasPorCanchaYFecha(@Param("canchaId") Long canchaId, @Param("fecha") LocalDate fecha);
}





