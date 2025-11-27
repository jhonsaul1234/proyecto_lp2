package com.example.sisventas.repository;

import com.example.sisventas.entity.RolEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;




public interface RolRepository extends JpaRepository<RolEntity, Long> {
    Optional<RolEntity> findByNombre(String nombre);
}
