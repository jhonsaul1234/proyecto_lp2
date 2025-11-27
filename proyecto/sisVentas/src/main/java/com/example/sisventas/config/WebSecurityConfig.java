package com.example.sisventas.config;

import com.example.sisventas.security.jwt.JwtAuthEntryPoint;
import com.example.sisventas.security.jwt.JwtAuthenticationFilter;
import com.example.sisventas.service.impl.CustomUserDetailsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.http.HttpMethod;



@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class WebSecurityConfig {


    @Autowired
    private CustomUserDetailsService userDetailsService;


    @Autowired
    private JwtAuthEntryPoint unauthorizedHandler;


    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;


    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }


    // ⚙️ Define explícitamente el AuthenticationProvider
    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }


    // ⚙️ AuthenticationManager con la configuración correcta
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }


    // ⚙️ Seguridad principal
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
                .cors(cors -> {}) // Usa la configuración del CorsFilter bean
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // IMPORTANTE: Las rutas más específicas deben ir ANTES de las generales
                        // Rutas completamente públicas (sin autenticación)
                        .requestMatchers(
                                "/api/auth/**", 
                                "/api/test/public",
                                "/pago-detalle/**",
                                "/eventos/activos", 
                                "/eventos/{id}",
                                "/usuarios/buscar-o-crear", 
                                "/usuarios/por-email"
                        ).permitAll()
                        // Operaciones de canchas que requieren ADMIN (crear, editar, eliminar)
                        .requestMatchers(
                                HttpMethod.POST,
                                "/canchas"
                        ).hasRole("ADMIN")
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/canchas/**"
                        ).hasRole("ADMIN")
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/canchas/**"
                        ).hasRole("ADMIN")
                        // Operaciones públicas de canchas (GET para ver canchas)
                        .requestMatchers(
                                HttpMethod.GET,
                                "/canchas/**"
                        ).permitAll()
                        // Operaciones de reservas que requieren ADMIN (cancelar, actualizar)
                        .requestMatchers(
                                HttpMethod.PUT, 
                                "/reservas/**"
                        ).hasRole("ADMIN")
                        // Operaciones públicas de reservas (GET, POST para crear reservas)
                        .requestMatchers(
                                HttpMethod.GET,
                                "/reservas/**"
                        ).permitAll()
                        .requestMatchers(
                                HttpMethod.POST,
                                "/reservas"
                        ).permitAll()
                        // Rutas que requieren rol ADMIN (deben ir después de las públicas)
                        .requestMatchers("/api/admin/**", "/canchas/admin/**").hasRole("ADMIN")
                        // Otras rutas de eventos que requieren ADMIN (más específicas)
                        .requestMatchers("/eventos/crear", "/eventos/editar/**", "/eventos/eliminar/**").hasRole("ADMIN")
                        // Todas las demás rutas requieren autenticación
                        .anyRequest().authenticated()
                )
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(unauthorizedHandler)
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }
}

