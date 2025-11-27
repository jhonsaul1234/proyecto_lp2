package com.example.sisventas.controller;

import com.example.sisventas.dto.PagoDetalleDTO;
import com.example.sisventas.service.PagoDetalleService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/pago-detalle")
public class PagoDetalleController {
    @Autowired
    private PagoDetalleService pagoDetalleService;

    @GetMapping
    public ResponseEntity<List<PagoDetalleDTO>> listar() {
        return new ResponseEntity<>(pagoDetalleService.listar(), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PagoDetalleDTO> buscarPorId(@PathVariable Long id) {
        return new ResponseEntity<>(pagoDetalleService.buscarPorId(id), HttpStatus.OK);
    }

    @GetMapping("/reserva/{reservaId}")
    public ResponseEntity<List<PagoDetalleDTO>> listarPorReserva(@PathVariable Long reservaId) {
        return new ResponseEntity<>(pagoDetalleService.listarPorReserva(reservaId), HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<PagoDetalleDTO> guardarPagoDetalle(@Valid @RequestBody PagoDetalleDTO pagoDetalleDTO) {
        return new ResponseEntity<>(pagoDetalleService.guardarPagoDetalle(pagoDetalleDTO), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PagoDetalleDTO> actualizarPagoDetalle(@PathVariable Long id, @Valid @RequestBody PagoDetalleDTO pagoDetalleDTO) {
        return new ResponseEntity<>(pagoDetalleService.actualizarPagoDetalle(id, pagoDetalleDTO), HttpStatus.OK);
    }
}





