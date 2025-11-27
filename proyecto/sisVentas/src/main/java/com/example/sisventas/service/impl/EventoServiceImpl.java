package com.example.sisventas.service.impl;

import com.example.sisventas.dto.EventoDTO;
import com.example.sisventas.entity.EventoEntity;
import com.example.sisventas.mapper.EventoMapper;
import com.example.sisventas.repository.EventoRepository;
import com.example.sisventas.service.EventoService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class EventoServiceImpl implements EventoService {
    @Autowired
    private EventoRepository eventoRepository;

    @Autowired
    private EventoMapper eventoMapper;

    @Override
    public List<EventoDTO> listar() {
        List<EventoEntity> eventos = eventoRepository.findAll();
        List<EventoDTO> dtos = new ArrayList<>();
        for (EventoEntity evento : eventos) {
            dtos.add(eventoMapper.eventoToEventoDTO(evento));
        }
        return dtos;
    }

    @Override
    public List<EventoDTO> listarActivos() {
        List<EventoEntity> eventos = eventoRepository.findByActivoTrue();
        List<EventoDTO> dtos = new ArrayList<>();
        for (EventoEntity evento : eventos) {
            dtos.add(eventoMapper.eventoToEventoDTO(evento));
        }
        return dtos;
    }

    @Override
    public EventoDTO buscarPorId(Long id) {
        EventoEntity evento = eventoRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Evento no encontrado"));
        return eventoMapper.eventoToEventoDTO(evento);
    }

    @Override
    public EventoDTO guardar(EventoDTO eventoDTO) {
        EventoEntity eventoEntity = eventoMapper.eventoDTOToEventoEntity(eventoDTO);
        if (eventoEntity.getActivo() == null) {
            eventoEntity.setActivo(true);
        }
        EventoEntity saved = eventoRepository.save(eventoEntity);
        return eventoMapper.eventoToEventoDTO(saved);
    }

    @Override
    public EventoDTO editar(Long id, EventoDTO eventoDTO) {
        EventoEntity evento = eventoRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Evento no encontrado"));

        evento.setTitulo(eventoDTO.getTitulo());
        evento.setDescripcion(eventoDTO.getDescripcion());
        evento.setFecha(eventoDTO.getFecha());
        evento.setHoraInicio(eventoDTO.getHoraInicio());
        evento.setHoraFin(eventoDTO.getHoraFin());
        evento.setUbicacion(eventoDTO.getUbicacion());
        evento.setImagenUri(eventoDTO.getImagenUri());
        if (eventoDTO.getActivo() != null) {
            evento.setActivo(eventoDTO.getActivo());
        }

        EventoEntity saved = eventoRepository.save(evento);
        return eventoMapper.eventoToEventoDTO(saved);
    }

    @Override
    public void borrar(Long id) {
        if (!eventoRepository.existsById(id)) {
            throw new EntityNotFoundException("Evento no encontrado");
        }
        eventoRepository.deleteById(id);
    }
}

