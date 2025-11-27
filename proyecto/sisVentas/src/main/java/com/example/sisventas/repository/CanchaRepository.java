package com.example.sisventas.repository;

import com.example.sisventas.entity.CanchaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CanchaRepository extends JpaRepository<CanchaEntity, Long> {
    @Query("SELECT c FROM CanchaEntity c WHERE LOWER(c.nombre) LIKE LOWER(CONCAT('%', :filtro, '%'))")
    List<CanchaEntity> buscarPorNombre(@Param("filtro") String filtro);

    List<CanchaEntity> findByDisponibleTrue();
}





