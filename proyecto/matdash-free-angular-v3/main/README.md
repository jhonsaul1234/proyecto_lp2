# Sistema de Reservas de Canchas

Frontend en Angular que consume la API `sisVentas` para gestionar canchas, reservas, pagos y autenticación con JWT.

## Requisitos

- Node.js 20+
- Angular CLI 20 (`npm install -g @angular/cli`)
- Java 17 y Maven Wrapper (incluido)
- MySQL con la base `reservas_cancha`

## Cómo ejecutar

1. **Backend (`sisVentas`)**
   ```bash
   cd ../sisVentas
   .\mvnw.cmd spring-boot:run
   ```
   La API se expone en `http://localhost:8080`.

2. **Frontend (`matdash`)**
   ```bash
   cd ../matdash-free-angular-v3/main
   npm install
   npm start
   ```
   La aplicación estará disponible en `http://localhost:4200`.

## Credenciales

Utiliza cualquier usuario creado vía `/api/auth/register` o existente en la tabla `usuarios`. El inicio de sesión genera un JWT que protege todas las rutas bajo `/admin`.

## Configuración

Los endpoints del backend se definen en `src/environments/environment*.ts`. Ajusta la propiedad `url` si despliegas la API en otro host o dominio.

