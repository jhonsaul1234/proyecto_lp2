package com.example.sisventas.service;

import com.example.sisventas.dto.EventoDTO;

import java.util.List;

public interface EventoService {
    List<EventoDTO> listar();
    List<EventoDTO> listarActivos();
    EventoDTO buscarPorId(Long id);
    EventoDTO guardar(EventoDTO eventoDTO);
    EventoDTO editar(Long id, EventoDTO eventoDTO);
    void borrar(Long id);
}

