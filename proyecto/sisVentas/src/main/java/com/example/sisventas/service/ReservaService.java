package com.example.sisventas.service;

import com.example.sisventas.dto.ReservaDTO;

import java.util.List;

public interface ReservaService {
    List<ReservaDTO> listar();

    ReservaDTO buscarPorId(Long id);

    ReservaDTO guardarReserva(ReservaDTO reservaDTO);

    ReservaDTO actualizarReserva(Long id, ReservaDTO reservaDTO);

    void cancelarReserva(Long id);

    List<ReservaDTO> listarPorUsuario(Long usuarioId);

    List<ReservaDTO> listarPorCancha(Long canchaId);
}





