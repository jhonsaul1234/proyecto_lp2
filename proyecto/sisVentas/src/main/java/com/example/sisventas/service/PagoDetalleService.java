package com.example.sisventas.service;

import com.example.sisventas.dto.PagoDetalleDTO;

import java.util.List;

public interface PagoDetalleService {
    List<PagoDetalleDTO> listar();

    PagoDetalleDTO buscarPorId(Long id);

    List<PagoDetalleDTO> listarPorReserva(Long reservaId);

    PagoDetalleDTO guardarPagoDetalle(PagoDetalleDTO pagoDetalleDTO);

    PagoDetalleDTO actualizarPagoDetalle(Long id, PagoDetalleDTO pagoDetalleDTO);
}





