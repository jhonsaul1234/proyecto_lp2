package com.example.sisventas.service.impl;

import com.example.sisventas.dto.PagoDetalleDTO;
import com.example.sisventas.entity.PagoDetalleEntity;
import com.example.sisventas.entity.ReservaEntity;
import com.example.sisventas.mapper.PagoDetalleMapper;
import com.example.sisventas.repository.PagoDetalleRepository;
import com.example.sisventas.repository.ReservaRepository;
import com.example.sisventas.service.PagoDetalleService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Service
public class PagoDetalleServiceImpl implements PagoDetalleService {
    @Autowired
    private PagoDetalleRepository pagoDetalleRepository;
    @Autowired
    private PagoDetalleMapper pagoDetalleMapper;
    @Autowired
    private ReservaRepository reservaRepository;

    @Override
    public List<PagoDetalleDTO> listar() {
        List<PagoDetalleEntity> pagos = pagoDetalleRepository.findAll();
        List<PagoDetalleDTO> dtos = new ArrayList<>();
        for (PagoDetalleEntity pago : pagos) {
            dtos.add(pagoDetalleMapper.pagoDetalleToPagoDetalleDTO(pago));
        }
        return dtos;
    }

    @Override
    public PagoDetalleDTO buscarPorId(Long id) {
        PagoDetalleEntity pago = pagoDetalleRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Pago no encontrado"));
        return pagoDetalleMapper.pagoDetalleToPagoDetalleDTO(pago);
    }

    @Override
    public List<PagoDetalleDTO> listarPorReserva(Long reservaId) {
        List<PagoDetalleEntity> pagos = pagoDetalleRepository.findByReservaId(reservaId);
        List<PagoDetalleDTO> dtos = new ArrayList<>();
        for (PagoDetalleEntity pago : pagos) {
            dtos.add(pagoDetalleMapper.pagoDetalleToPagoDetalleDTO(pago));
        }
        return dtos;
    }

    @Transactional
    @Override
    public PagoDetalleDTO guardarPagoDetalle(PagoDetalleDTO pagoDetalleDTO) {
        // Validar que la reserva existe
        ReservaEntity reserva = reservaRepository.findById(pagoDetalleDTO.getReservaId())
                .orElseThrow(() -> new EntityNotFoundException("Reserva no encontrada"));

        PagoDetalleEntity pagoEntity = pagoDetalleMapper.pagoDetalleDTOToPagoDetalleEntity(pagoDetalleDTO);
        pagoEntity.setReserva(reserva);
        
        // Si el estado es PAGADO, establecer fecha de pago y actualizar estado de reserva
        if (pagoEntity.getEstadoPago() == PagoDetalleEntity.EstadoPago.PAGADO) {
            pagoEntity.setFechaPago(new Date());
            // Actualizar estado de la reserva a CONFIRMADA cuando el pago está PAGADO
            reserva.setEstado(ReservaEntity.EstadoReserva.CONFIRMADA);
            reservaRepository.save(reserva);
        }

        return pagoDetalleMapper.pagoDetalleToPagoDetalleDTO(pagoDetalleRepository.save(pagoEntity));
    }

    @Override
    public PagoDetalleDTO actualizarPagoDetalle(Long id, PagoDetalleDTO pagoDetalleDTO) {
        PagoDetalleEntity pago = pagoDetalleRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Pago no encontrado"));

        pago.setMonto(pagoDetalleDTO.getMonto());
        pago.setMetodoPago(pagoDetalleDTO.getMetodoPago());
        pago.setEstadoPago(pagoDetalleDTO.getEstadoPago());
        pago.setNumeroTransaccion(pagoDetalleDTO.getNumeroTransaccion());
        pago.setNotas(pagoDetalleDTO.getNotas());

        // Si el estado cambia a PAGADO, establecer fecha de pago
        if (pago.getEstadoPago() == PagoDetalleEntity.EstadoPago.PAGADO && pago.getFechaPago() == null) {
            pago.setFechaPago(new Date());
        }

        return pagoDetalleMapper.pagoDetalleToPagoDetalleDTO(pagoDetalleRepository.save(pago));
    }
}

