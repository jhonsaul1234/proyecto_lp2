package com.example.sisventas.mapper;

import com.example.sisventas.dto.PagoDetalleDTO;
import com.example.sisventas.entity.PagoDetalleEntity;
import com.example.sisventas.entity.ReservaEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface PagoDetalleMapper {

    PagoDetalleMapper INSTANCE = Mappers.getMapper(PagoDetalleMapper.class);

    @Mapping(source = "reserva.id", target = "reservaId")
    PagoDetalleDTO pagoDetalleToPagoDetalleDTO(PagoDetalleEntity pagoDetalleEntity);

    @Mapping(source = "reservaId", target = "reserva", qualifiedByName = "idToReserva")
    @Mapping(target = "id", ignore = true)
    PagoDetalleEntity pagoDetalleDTOToPagoDetalleEntity(PagoDetalleDTO pagoDetalleDTO);

    @Named("idToReserva")
    default ReservaEntity idToReserva(Long reservaId) {
        if (reservaId == null) {
            return null;
        }
        ReservaEntity reservaEntity = new ReservaEntity();
        reservaEntity.setId(reservaId);
        return reservaEntity;
    }
}





