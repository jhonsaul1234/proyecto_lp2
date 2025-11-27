package com.example.sisventas.mapper;

import com.example.sisventas.dto.EventoDTO;
import com.example.sisventas.entity.EventoEntity;
import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface EventoMapper {
    EventoMapper INSTANCE = Mappers.getMapper(EventoMapper.class);

    EventoDTO eventoToEventoDTO(EventoEntity eventoEntity);
    EventoEntity eventoDTOToEventoEntity(EventoDTO eventoDTO);
}

