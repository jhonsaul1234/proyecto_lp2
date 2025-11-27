package com.example.sisventas.service.impl;

import com.example.sisventas.dto.ReservaDTO;
import com.example.sisventas.entity.CanchaEntity;
import com.example.sisventas.entity.ReservaEntity;
import com.example.sisventas.entity.UsuarioEntity;
import com.example.sisventas.mapper.ReservaMapper;
import com.example.sisventas.repository.CanchaRepository;
import com.example.sisventas.repository.ReservaRepository;
import com.example.sisventas.repository.UsuarioRepository;
import com.example.sisventas.service.ReservaService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class ReservaServiceImpl implements ReservaService {
    @Autowired
    private ReservaRepository reservaRepository;
    @Autowired
    private ReservaMapper reservaMapper;
    @Autowired
    private CanchaRepository canchaRepository;
    @Autowired
    private UsuarioRepository usuarioRepository;

    @Override
    public List<ReservaDTO> listar() {
        List<ReservaEntity> reservas = reservaRepository.findAll();
        List<ReservaDTO> dtos = new ArrayList<>();
        for (ReservaEntity reserva : reservas) {
            ReservaDTO reservaDTO = reservaMapper.reservaToReservaDTO(reserva);
            dtos.add(reservaDTO);
        }
        return dtos;
    }

    @Override
    public ReservaDTO buscarPorId(Long id) {
        ReservaEntity reserva = reservaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Reserva no encontrada"));
        return reservaMapper.reservaToReservaDTO(reserva);
    }

    @Transactional
    @Override
    public ReservaDTO guardarReserva(ReservaDTO reservaDTO) {
        // Validar que el usuario existe
        UsuarioEntity usuarioEntity = usuarioRepository.findById(reservaDTO.getUsuarioId())
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

        // Validar que la cancha existe
        CanchaEntity canchaEntity = canchaRepository.findById(reservaDTO.getCanchaId())
                .orElseThrow(() -> new EntityNotFoundException("Cancha no encontrada"));

        // Validar que la cancha está disponible
        if (!canchaEntity.getDisponible()) {
            throw new IllegalArgumentException("La cancha no está disponible");
        }

        // Validar que no hay conflictos de horario
        List<ReservaEntity> reservasExistentes = reservaRepository
                .findReservasActivasPorCanchaYFecha(reservaDTO.getCanchaId(), reservaDTO.getFecha());
        
        for (ReservaEntity reservaExistente : reservasExistentes) {
            if (hayConflictoHorario(reservaDTO.getHoraInicio(), reservaDTO.getHoraFin(),
                    reservaExistente.getHoraInicio(), reservaExistente.getHoraFin())) {
                throw new IllegalArgumentException("Ya existe una reserva en ese horario");
            }
        }

        // Calcular precio total
        BigDecimal precioTotal = calcularPrecioTotal(canchaEntity.getPrecioPorHora(),
                reservaDTO.getHoraInicio(), reservaDTO.getHoraFin());

        // Crear la reserva
        ReservaEntity reservaEntity = reservaMapper.reservaDTOToReservaEntity(reservaDTO);
        reservaEntity.setUsuario(usuarioEntity);
        reservaEntity.setCancha(canchaEntity);
        reservaEntity.setPrecioTotal(precioTotal);
        reservaEntity.setEstado(ReservaEntity.EstadoReserva.PENDIENTE);

        return reservaMapper.reservaToReservaDTO(reservaRepository.save(reservaEntity));
    }

    @Override
    public ReservaDTO actualizarReserva(Long id, ReservaDTO reservaDTO) {
        ReservaEntity reserva = reservaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Reserva no encontrada"));

        reserva.setFecha(reservaDTO.getFecha());
        reserva.setHoraInicio(reservaDTO.getHoraInicio());
        reserva.setHoraFin(reservaDTO.getHoraFin());
        reserva.setNotas(reservaDTO.getNotas());
        reserva.setEstado(reservaDTO.getEstado());

        // Recalcular precio si cambió el horario
        if (reserva.getCancha() != null && reserva.getCancha().getPrecioPorHora() != null) {
            BigDecimal nuevoPrecio = calcularPrecioTotal(reserva.getCancha().getPrecioPorHora(),
                    reserva.getHoraInicio(), reserva.getHoraFin());
            reserva.setPrecioTotal(nuevoPrecio);
        }

        return reservaMapper.reservaToReservaDTO(reservaRepository.save(reserva));
    }

    @Override
    public void cancelarReserva(Long id) {
        ReservaEntity reserva = reservaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Reserva no encontrada"));
        reserva.setEstado(ReservaEntity.EstadoReserva.CANCELADA);
        reservaRepository.save(reserva);
    }

    @Override
    public List<ReservaDTO> listarPorUsuario(Long usuarioId) {
        List<ReservaEntity> reservas = reservaRepository.findByUsuarioId(usuarioId);
        List<ReservaDTO> dtos = new ArrayList<>();
        for (ReservaEntity reserva : reservas) {
            dtos.add(reservaMapper.reservaToReservaDTO(reserva));
        }
        return dtos;
    }

    @Override
    public List<ReservaDTO> listarPorCancha(Long canchaId) {
        List<ReservaEntity> reservas = reservaRepository.findByCanchaId(canchaId);
        List<ReservaDTO> dtos = new ArrayList<>();
        for (ReservaEntity reserva : reservas) {
            dtos.add(reservaMapper.reservaToReservaDTO(reserva));
        }
        return dtos;
    }

    private boolean hayConflictoHorario(java.time.LocalTime inicio1, java.time.LocalTime fin1,
                                       java.time.LocalTime inicio2, java.time.LocalTime fin2) {
        return (inicio1.isBefore(fin2) && fin1.isAfter(inicio2));
    }

    private BigDecimal calcularPrecioTotal(BigDecimal precioPorHora, java.time.LocalTime horaInicio, java.time.LocalTime horaFin) {
        if (precioPorHora == null) {
            return BigDecimal.ZERO;
        }
        Duration duracion = Duration.between(horaInicio, horaFin);
        long horas = duracion.toHours();
        long minutos = duracion.toMinutes() % 60;
        double horasDecimales = horas + (minutos / 60.0);
        return precioPorHora.multiply(BigDecimal.valueOf(horasDecimales));
    }
}





