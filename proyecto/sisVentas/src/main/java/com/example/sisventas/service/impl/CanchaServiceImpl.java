package com.example.sisventas.service.impl;

import com.example.sisventas.dto.CanchaDTO;
import com.example.sisventas.entity.CanchaEntity;
import com.example.sisventas.mapper.CanchaMapper;
import com.example.sisventas.repository.CanchaRepository;
import com.example.sisventas.service.CanchaService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CanchaServiceImpl implements CanchaService {
    @Autowired
    private CanchaRepository canchaRepository;

    @Autowired
    private CanchaMapper canchaMapper;

    @Override
    public List<CanchaDTO> listar() {
        return canchaMapper.canchasEntitiesACanchaDTOs(canchaRepository.findAll());
    }

    @Override
    public List<CanchaDTO> listarPorNombre(String filtro) {
        return canchaMapper.canchasEntitiesACanchaDTOs(canchaRepository.buscarPorNombre(filtro));
    }

    @Override
    public List<CanchaDTO> listarDisponibles() {
        return canchaMapper.canchasEntitiesACanchaDTOs(canchaRepository.findByDisponibleTrue());
    }

    @Override
    public CanchaDTO buscarPorId(Long id) {
        CanchaEntity canchaEntity = canchaRepository.findById(id).orElseThrow(()
                -> new EntityNotFoundException("Cancha no encontrada"));
        return canchaMapper.canchaEntityACanchaDTO(canchaEntity);
    }

    @Override
    public CanchaDTO guardar(CanchaDTO canchaDTO) {
        CanchaEntity canchaEntity = canchaMapper.canchaDTOACanchaEntity(canchaDTO);
        return canchaMapper.canchaEntityACanchaDTO(canchaRepository.save(canchaEntity));
    }

    @Override
    public CanchaDTO editar(Long id, CanchaDTO canchaDTO) {
        Optional<CanchaEntity> canchaEntity = Optional.ofNullable(canchaRepository.findById(id).orElseThrow(()
                -> new EntityNotFoundException("Cancha no encontrada")));

        CanchaEntity canchaActualizada = new CanchaEntity();
        if (canchaEntity.isPresent()) {
            CanchaEntity entity = canchaEntity.get();
            entity.setNombre(canchaDTO.getNombre());
            entity.setTipo(canchaDTO.getTipo());
            entity.setUbicacion(canchaDTO.getUbicacion());
            entity.setDescripcion(canchaDTO.getDescripcion());
            entity.setCapacidadJugadores(canchaDTO.getCapacidadJugadores());
            entity.setPrecioPorHora(canchaDTO.getPrecioPorHora());
            entity.setDisponible(canchaDTO.getDisponible());
            entity.setImagenUri(canchaDTO.getImagenUri());
            canchaActualizada = canchaRepository.save(entity);
        }
        return canchaMapper.canchaEntityACanchaDTO(canchaActualizada);
    }

    @Override
    public void borrar(Long id) {
        canchaRepository.deleteById(id);
    }
}





