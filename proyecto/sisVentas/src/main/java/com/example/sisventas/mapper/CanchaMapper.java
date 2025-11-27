package com.example.sisventas.mapper;

import com.example.sisventas.dto.CanchaDTO;
import com.example.sisventas.entity.CanchaEntity;
import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CanchaMapper {
    CanchaMapper INSTANCE = Mappers.getMapper(CanchaMapper.class);

    CanchaDTO canchaEntityACanchaDTO(CanchaEntity canchaEntity);

    List<CanchaDTO> canchasEntitiesACanchaDTOs(List<CanchaEntity> canchaEntities);

    CanchaEntity canchaDTOACanchaEntity(CanchaDTO canchaDTO);
}





