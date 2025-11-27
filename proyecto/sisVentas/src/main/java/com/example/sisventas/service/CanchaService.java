package com.example.sisventas.service;

import com.example.sisventas.dto.CanchaDTO;

import java.util.List;

public interface CanchaService {
    List<CanchaDTO> listar();

    List<CanchaDTO> listarPorNombre(String filtro);

    List<CanchaDTO> listarDisponibles();

    CanchaDTO buscarPorId(Long id);

    CanchaDTO guardar(CanchaDTO canchaDTO);

    CanchaDTO editar(Long id, CanchaDTO canchaDTO);

    void borrar(Long id);
}





