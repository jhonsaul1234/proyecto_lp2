package com.example.sisventas.security.jwt;

import com.example.sisventas.service.impl.CustomUserDetailsService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.util.stream.Collectors;


import java.io.IOException;
import java.util.List;


/**
 * Filtro JWT que se ejecuta en cada petición HTTP.
 * Se encarga de validar el token y autenticar al usuario.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {


    @Autowired
    private JwtUtils jwtUtils;


    @Autowired
    private CustomUserDetailsService userDetailsService;

    /**
     * Define qué rutas NO deben pasar por este filtro
     */
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();
        String method = request.getMethod();
        
        // Rutas completamente públicas
        if (path.startsWith("/api/auth/") || 
            path.startsWith("/api/test/public") ||
            path.startsWith("/pago-detalle") ||
            path.startsWith("/usuarios/buscar-o-crear") ||
            path.startsWith("/usuarios/por-email")) {
            return true;
        }
        
        // Para canchas: GET es público, POST/PUT/DELETE requieren autenticación
        if (path.startsWith("/canchas")) {
            return "GET".equals(method);
        }
        
        // Para reservas: GET y POST son públicos, PUT requiere autenticación
        if (path.startsWith("/reservas")) {
            return "GET".equals(method) || "POST".equals(method);
        }
        
        return false;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {


        // Para rutas protegidas, intenta validar el token JWT
        try {
            String jwt = parseJwt(request);
            if (jwt != null && jwtUtils.validateJwtToken(jwt)) {


                String username = jwtUtils.getUserNameFromJwtToken(jwt);
                List<String> roles = jwtUtils.getRolesFromJwtToken(jwt);


                // Construir autoridades desde los roles del token
                List<GrantedAuthority> authorities = roles.stream()
                        .map(role -> new SimpleGrantedAuthority(role))
                        .collect(Collectors.toList());




                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(username, null, authorities);
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));


                // Registrar la autenticación en el contexto de seguridad
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
            // Si no hay token o es inválido, continúa sin autenticación
            // Spring Security decidirá si permite o rechaza la petición
        } catch (Exception e) {
            logger.error("❌ No se pudo establecer la autenticación del usuario: " + e.getMessage(), e);
            // En caso de error, continúa sin autenticación
        }


        filterChain.doFilter(request, response);
    }


    /**
     * Extrae el token JWT del encabezado Authorization
     */
    private String parseJwt(HttpServletRequest request) {
        String headerAuth = request.getHeader("Authorization");


        if (headerAuth != null && headerAuth.startsWith("Bearer ")) {
            return headerAuth.substring(7);
        }
        return null;
    }
}
