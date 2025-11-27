package com.example.sisventas.config;

import com.example.sisventas.entity.CanchaEntity;
import com.example.sisventas.entity.RolEntity;
import com.example.sisventas.entity.UsuarioEntity;
import com.example.sisventas.repository.CanchaRepository;
import com.example.sisventas.repository.RolRepository;
import com.example.sisventas.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private RolRepository rolRepository;

    @Autowired
    private CanchaRepository canchaRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Crear roles si no existen
        crearRoles();

        // Crear usuarios de ejemplo si no existen
        crearUsuariosEjemplo();

        // Crear canchas de ejemplo si no existen
        crearCanchasEjemplo();
    }

    private void crearRoles() {
        crearRolSiNoExiste("ROLE_ADMIN", "Administrador del sistema");
        crearRolSiNoExiste("ROLE_USER", "Usuario estándar del sistema");
        crearRolSiNoExiste("ROLE_VENDEDOR", "Usuario con permisos de venta");
    }

    private void crearRolSiNoExiste(String nombre, String descripcion) {
        if (!rolRepository.findByNombre(nombre).isPresent()) {
            RolEntity rol = new RolEntity();
            rol.setNombre(nombre);
            rol.setDescripcion(descripcion);
            rolRepository.save(rol);
        }
    }

    private void crearUsuariosEjemplo() {
        if (usuarioRepository.count() == 0) {
            // Usuario Admin
            UsuarioEntity admin = new UsuarioEntity();
            admin.setUsername("admin");
            admin.setEmail("admin@volleyballcourts.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setNombre("Administrador");
            admin.setApellido("Sistema");
            admin.setTelefono("999999999");
            admin.setActivo(true);

            RolEntity rolAdmin = rolRepository.findByNombre("ROLE_ADMIN")
                    .orElseThrow(() -> new RuntimeException("Rol ADMIN no encontrado"));
            Set<RolEntity> rolesAdmin = new HashSet<>();
            rolesAdmin.add(rolAdmin);
            admin.setRoles(rolesAdmin);

            usuarioRepository.save(admin);

            // Usuario Cliente de ejemplo
            UsuarioEntity cliente1 = new UsuarioEntity();
            cliente1.setUsername("cliente1");
            cliente1.setEmail("cliente1@example.com");
            cliente1.setPassword(passwordEncoder.encode("cliente123"));
            cliente1.setNombre("Juan");
            cliente1.setApellido("Pérez");
            cliente1.setTelefono("987654321");
            cliente1.setActivo(true);

            RolEntity rolUser = rolRepository.findByNombre("ROLE_USER")
                    .orElseThrow(() -> new RuntimeException("Rol USER no encontrado"));
            Set<RolEntity> rolesUser = new HashSet<>();
            rolesUser.add(rolUser);
            cliente1.setRoles(rolesUser);

            usuarioRepository.save(cliente1);

            System.out.println("✅ Usuarios de ejemplo creados:");
            System.out.println("   - Admin: admin@volleyballcourts.com / admin123");
            System.out.println("   - Cliente: cliente1@example.com / cliente123");
        }
    }

    private void crearCanchasEjemplo() {
        if (canchaRepository.count() == 0) {
            // Cancha 1
            CanchaEntity cancha1 = new CanchaEntity();
            cancha1.setNombre("Central Play Beach");
            cancha1.setTipo("Fútbol");
            cancha1.setUbicacion("Playa Principal");
            cancha1.setDescripcion("Cancha de arena de voleibol de playa con vista panorámica. Perfecta para partidos competitivos o recreativos.");
            cancha1.setCapacidadJugadores(8);
            cancha1.setPrecioPorHora(new BigDecimal("25.00"));
            cancha1.setDisponible(true);
            cancha1.setImagenUri("https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80");
            canchaRepository.save(cancha1);

            // Cancha 2
            CanchaEntity cancha2 = new CanchaEntity();
            cancha2.setNombre("Sunset Beach Courts");
            cancha2.setTipo("Fútbol");
            cancha2.setUbicacion("Zona Oeste");
            cancha2.setDescripcion("Experimenta el voleibol en su máxima expresión con vistas al atardecer. Iluminación profesional para partidos nocturnos.");
            cancha2.setCapacidadJugadores(8);
            cancha2.setPrecioPorHora(new BigDecimal("30.00"));
            cancha2.setDisponible(true);
            cancha2.setImagenUri("https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&q=80");
            canchaRepository.save(cancha2);

            // Cancha 3
            CanchaEntity cancha3 = new CanchaEntity();
            cancha3.setNombre("Greenside Park");
            cancha3.setTipo("Fútbol");
            cancha3.setUbicacion("Parque Central");
            cancha3.setDescripcion("Cancha rodeada de naturaleza con ambiente familiar. Ideal para entrenamientos y torneos locales.");
            cancha3.setCapacidadJugadores(8);
            cancha3.setPrecioPorHora(new BigDecimal("20.00"));
            cancha3.setDisponible(true);
            cancha3.setImagenUri("https://images.unsplash.com/photo-1522778119026-d647f0596c39?w=800&q=80");
            canchaRepository.save(cancha3);

            // Cancha 4
            CanchaEntity cancha4 = new CanchaEntity();
            cancha4.setNombre("Elite Sports Court");
            cancha4.setTipo("Fútbol");
            cancha4.setUbicacion("Centro Deportivo");
            cancha4.setDescripcion("Cancha cubierta con instalaciones de primera clase. Aire acondicionado y vestuarios premium.");
            cancha4.setCapacidadJugadores(12);
            cancha4.setPrecioPorHora(new BigDecimal("35.00"));
            cancha4.setDisponible(true);
            cancha4.setImagenUri("https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&q=80");
            canchaRepository.save(cancha4);

            System.out.println("✅ Canchas de ejemplo creadas: 4 canchas disponibles");
        }
    }
}

