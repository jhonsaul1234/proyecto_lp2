package com.example.sisventas.security.jwt;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;


import java.io.IOException;
import java.util.Arrays;
import java.util.List;


/**
 * Manejador para respuestas 401 (no autorizado)
 */
@Component
public class JwtAuthEntryPoint implements AuthenticationEntryPoint {


    private static final Logger logger = LoggerFactory.getLogger(JwtAuthEntryPoint.class);
    
    // Lista de rutas públicas que no deberían activar este entry point
    private static final List<String> RUTAS_PUBLICAS = Arrays.asList(
        "/api/auth/",
        "/api/test/public",
        "/canchas",
        "/reservas",
        "/pago-detalle",
        "/usuarios/buscar-o-crear",
        "/usuarios/por-email",
        "/eventos/activos"
    );


    @Override
    public void commence(HttpServletRequest request,
                         HttpServletResponse response,
                         AuthenticationException authException) throws IOException {
        
        String path = request.getRequestURI();
        
        // Verificar si la ruta es pública
        boolean esRutaPublica = RUTAS_PUBLICAS.stream().anyMatch(path::startsWith);
        
        if (esRutaPublica) {
            // Para rutas públicas, no deberíamos llegar aquí
            // Si llegamos, es un error de configuración, pero permitimos el acceso
            logger.warn("⚠️ AuthenticationEntryPoint activado en ruta pública: {}. Permitiendo acceso.", path);
            // No establecer ningún status de error, simplemente retornar
            // Esto permite que la petición continúe sin bloqueo
            return;
        }


        String message = (authException != null && authException.getMessage() != null)
                ? authException.getMessage()
                : "Token inválido o no proporcionado";


        logger.error("Error de autenticación no autorizada en ruta protegida: {} - {}", path, message);


        response.setContentType("application/json");
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.getWriter().write("""
           {
             "path": "%s",
             "error": "Unauthorized",
             "message": "Error de autenticación: %s",
             "status": 401
           }
           """.formatted(path, message));
    }
}
