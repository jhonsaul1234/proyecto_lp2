package com.example.sisventas.controller;

import com.example.sisventas.dto.CanchaDTO;
import com.example.sisventas.service.CanchaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/canchas")
public class CanchaController {
    @Autowired
    private CanchaService canchaService;

    @GetMapping
    public ResponseEntity<List<CanchaDTO>> listar() {
        return new ResponseEntity<>(canchaService.listar(), HttpStatus.OK);
    }

    @GetMapping("/disponibles")
    public ResponseEntity<List<CanchaDTO>> listarDisponibles() {
        return new ResponseEntity<>(canchaService.listarDisponibles(), HttpStatus.OK);
    }

    @GetMapping("/buscar")
    public ResponseEntity<List<CanchaDTO>> listarPorNombre(@RequestParam String filtro) {
        return new ResponseEntity<>(canchaService.listarPorNombre(filtro), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CanchaDTO> buscarPorId(@PathVariable Long id) {
        return new ResponseEntity<>(canchaService.buscarPorId(id), HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<CanchaDTO> create(@Valid @RequestBody CanchaDTO canchaDTO) {
        return new ResponseEntity<>(canchaService.guardar(canchaDTO), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CanchaDTO> editar(@PathVariable Long id, @Valid @RequestBody CanchaDTO canchaDTO) {
        return new ResponseEntity<>(canchaService.editar(id, canchaDTO), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        try {
            canchaService.borrar(id);
            return new ResponseEntity<>(new SuccessResponse("Cancha eliminada correctamente"), HttpStatus.OK);
        } catch (jakarta.persistence.EntityNotFoundException e) {
            return new ResponseEntity<>(
                new ErrorResponse("Cancha no encontrada", e.getMessage()),
                HttpStatus.NOT_FOUND
            );
        } catch (Exception e) {
            return new ResponseEntity<>(
                new ErrorResponse("Error al eliminar la cancha", e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
    
    // Clase interna para respuestas de éxito
    private static class SuccessResponse {
        private String message;
        
        public SuccessResponse(String message) {
            this.message = message;
        }
        
        public String getMessage() {
            return message;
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





