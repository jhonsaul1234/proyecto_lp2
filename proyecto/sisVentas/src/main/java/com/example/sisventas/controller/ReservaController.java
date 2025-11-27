package com.example.sisventas.controller;

import com.example.sisventas.dto.ReservaDTO;
import com.example.sisventas.entity.ReservaEntity;
import com.example.sisventas.service.ReservaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reservas")
public class ReservaController {
    @Autowired
    private ReservaService reservaService;

    @GetMapping
    public ResponseEntity<List<ReservaDTO>> getReservas() {
        return new ResponseEntity<>(reservaService.listar(), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReservaDTO> buscarPorId(@PathVariable Long id) {
        return new ResponseEntity<>(reservaService.buscarPorId(id), HttpStatus.OK);
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<ReservaDTO>> listarPorUsuario(@PathVariable Long usuarioId) {
        return new ResponseEntity<>(reservaService.listarPorUsuario(usuarioId), HttpStatus.OK);
    }

    @GetMapping("/cancha/{canchaId}")
    public ResponseEntity<List<ReservaDTO>> listarPorCancha(@PathVariable Long canchaId) {
        return new ResponseEntity<>(reservaService.listarPorCancha(canchaId), HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<ReservaDTO> guardarReserva(@Valid @RequestBody ReservaDTO reservaDTO) {
        return new ResponseEntity<>(reservaService.guardarReserva(reservaDTO), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ReservaDTO> actualizarReserva(@PathVariable Long id, @Valid @RequestBody ReservaDTO reservaDTO) {
        return new ResponseEntity<>(reservaService.actualizarReserva(id, reservaDTO), HttpStatus.OK);
    }

    @PutMapping("/{id}/cancelar")
    public ResponseEntity<?> cancelarReserva(@PathVariable Long id) {
        try {
            reservaService.cancelarReserva(id);
            // Devolver la reserva actualizada para que el frontend pueda actualizar la lista
            ReservaDTO reservaActualizada = reservaService.buscarPorId(id);
            return new ResponseEntity<>(reservaActualizada, HttpStatus.OK);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return new ResponseEntity<>(
                new ErrorResponse("Reserva no encontrada", e.getMessage()),
                HttpStatus.NOT_FOUND
            );
        } catch (Exception e) {
            return new ResponseEntity<>(
                new ErrorResponse("Error al cancelar la reserva", e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
    
    @PutMapping("/{id}/confirmar")
    public ResponseEntity<?> confirmarReserva(@PathVariable Long id) {
        try {
            ReservaDTO reservaDTO = reservaService.buscarPorId(id);
            reservaDTO.setEstado(ReservaEntity.EstadoReserva.CONFIRMADA);
            ReservaDTO reservaActualizada = reservaService.actualizarReserva(id, reservaDTO);
            return new ResponseEntity<>(reservaActualizada, HttpStatus.OK);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return new ResponseEntity<>(
                new ErrorResponse("Reserva no encontrada", e.getMessage()),
                HttpStatus.NOT_FOUND
            );
        } catch (Exception e) {
            return new ResponseEntity<>(
                new ErrorResponse("Error al confirmar la reserva", e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
    
    // Clase interna para respuestas de error
    private static class ErrorResponse {
        private String error;
        private String message;
        
        public ErrorResponse(String error, String message) {
            this.error = error;
            this.message = message;
        }
        
        public String getError() {
            return error;
        }
        
        public String getMessage() {
            return message;
        }
    }
}





