package com.example.sisventas.repository;

import com.example.sisventas.entity.EventoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface EventoRepository extends JpaRepository<EventoEntity, Long> {
    List<EventoEntity> findByActivoTrue();
    List<EventoEntity> findByActivoTrueAndFechaGreaterThanEqual(LocalDate fecha);
}

