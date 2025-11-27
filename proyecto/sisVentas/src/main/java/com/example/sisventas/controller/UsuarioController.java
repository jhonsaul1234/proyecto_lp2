package com.example.sisventas.controller;

import com.example.sisventas.entity.RolEntity;
import com.example.sisventas.entity.UsuarioEntity;
import com.example.sisventas.repository.RolRepository;
import com.example.sisventas.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private RolRepository rolRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /**
     * Busca un usuario por email o lo crea si no existe
     * Útil para reservas donde el usuario puede no estar registrado
     */
    @PostMapping("/buscar-o-crear")
    public ResponseEntity<UsuarioEntity> buscarOCrearUsuario(
            @RequestParam String email,
            @RequestParam String nombre,
            @RequestParam(required = false) String telefono) {
        
        Optional<UsuarioEntity> usuarioOpt = usuarioRepository.findByEmail(email);
        
        if (usuarioOpt.isPresent()) {
            return ResponseEntity.ok(usuarioOpt.get());
        }
        
        // Crear nuevo usuario
        UsuarioEntity nuevoUsuario = new UsuarioEntity();
        nuevoUsuario.setEmail(email);
        nuevoUsuario.setUsername(email.split("@")[0] + System.currentTimeMillis()); // Username único
        nuevoUsuario.setPassword(passwordEncoder.encode("temp123")); // Contraseña temporal
        nuevoUsuario.setNombre(nombre);
        nuevoUsuario.setApellido(""); // Se puede actualizar después
        nuevoUsuario.setTelefono(telefono);
        nuevoUsuario.setActivo(true);
        
        // Asignar rol USER por defecto
        RolEntity rolUser = rolRepository.findByNombre("ROLE_USER")
                .orElseThrow(() -> new RuntimeException("Rol USER no encontrado"));
        Set<RolEntity> roles = new HashSet<>();
        roles.add(rolUser);
        nuevoUsuario.setRoles(roles);
        
        UsuarioEntity usuarioGuardado = usuarioRepository.save(nuevoUsuario);
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioGuardado);
    }

    /**
     * Busca un usuario por email
     */
    @GetMapping("/por-email")
    public ResponseEntity<UsuarioEntity> buscarPorEmail(@RequestParam String email) {
        Optional<UsuarioEntity> usuario = usuarioRepository.findByEmail(email);
        return usuario.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}





