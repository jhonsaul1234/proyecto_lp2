package com.example.sisventas.mapper;

import com.example.sisventas.dto.ReservaDTO;
import com.example.sisventas.entity.CanchaEntity;
import com.example.sisventas.entity.ReservaEntity;
import com.example.sisventas.entity.UsuarioEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface ReservaMapper {

    ReservaMapper INSTANCE = Mappers.getMapper(ReservaMapper.class);

    @Mapping(source = "usuario.id", target = "usuarioId")
    @Mapping(source = "usuario.nombre", target = "nombreUsuario")
    @Mapping(source = "usuario.email", target = "emailUsuario")
    @Mapping(source = "cancha.id", target = "canchaId")
    @Mapping(source = "cancha.nombre", target = "nombreCancha")
    @Mapping(source = "cancha.tipo", target = "tipoCancha")
    @Mapping(source = "cancha.ubicacion", target = "ubicacionCancha")
    ReservaDTO reservaToReservaDTO(ReservaEntity reserva);

    @Mapping(source = "usuarioId", target = "usuario", qualifiedByName = "idToUsuario")
    @Mapping(source = "canchaId", target = "cancha", qualifiedByName = "idToCancha")
    @Mapping(target = "id", ignore = true)
    ReservaEntity reservaDTOToReservaEntity(ReservaDTO reservaDTO);

    @Named("idToUsuario")
    default UsuarioEntity idToUsuario(Long usuarioId) {
        if (usuarioId == null) {
            return null;
        }
        UsuarioEntity usuarioEntity = new UsuarioEntity();
        usuarioEntity.setId(usuarioId);
        return usuarioEntity;
    }

    @Named("idToCancha")
    default CanchaEntity idToCancha(Long canchaId) {
        if (canchaId == null) {
            return null;
        }
        CanchaEntity canchaEntity = new CanchaEntity();
        canchaEntity.setId(canchaId);
        return canchaEntity;
    }
}





