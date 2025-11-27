package com.example.sisventas.controller;

import com.example.sisventas.dto.EventoDTO;
import com.example.sisventas.service.EventoService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/eventos")
public class EventoController {
    @Autowired
    private EventoService eventoService;

    @GetMapping
    public ResponseEntity<List<EventoDTO>> listar() {
        return new ResponseEntity<>(eventoService.listar(), HttpStatus.OK);
    }

    @GetMapping("/activos")
    public ResponseEntity<List<EventoDTO>> listarActivos() {
        return new ResponseEntity<>(eventoService.listarActivos(), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventoDTO> buscarPorId(@PathVariable Long id) {
        return new ResponseEntity<>(eventoService.buscarPorId(id), HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<EventoDTO> create(@Valid @RequestBody EventoDTO eventoDTO) {
        return new ResponseEntity<>(eventoService.guardar(eventoDTO), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<EventoDTO> editar(@PathVariable Long id, @Valid @RequestBody EventoDTO eventoDTO) {
        return new ResponseEntity<>(eventoService.editar(id, eventoDTO), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(@PathVariable Long id) {
        eventoService.borrar(id);
        return new ResponseEntity<>("Evento eliminado", HttpStatus.OK);
    }
}

