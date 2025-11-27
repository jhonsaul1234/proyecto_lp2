import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = '';

      if (error.error instanceof ErrorEvent) {
        errorMessage = `Error: ${error.error.message}`;
      } else {
        // Rutas públicas que no deberían requerir autenticación
        const rutasPublicas = ['/reservas', '/pago-detalle', '/canchas', '/usuarios/buscar-o-crear', '/usuarios/por-email'];
        const esRutaPublica = rutasPublicas.some(ruta => req.url.includes(ruta));

        switch (error.status) {
          case 401:
            errorMessage = error?.error?.message || error?.message || 'No autorizado. Por favor inicia sesión.';
            // Solo redirigir si no es una ruta pública
            if (!esRutaPublica) {
              router.navigate(['/authentication/side-login']);
            } else {
              // Para rutas públicas, mostrar el mensaje pero no redirigir
              console.error('Error 401 en ruta pública:', req.url, errorMessage);
            }
            break;
          case 403:
            errorMessage = error?.error?.message || error?.message || 'Acceso prohibido.';
            break;
          case 404:
            errorMessage = error?.error?.message || error?.message || 'Recurso no encontrado.';
            break;
          case 500:
            errorMessage = error?.error?.message || error?.message || 'Error interno del servidor.';
            break;
          default:
            errorMessage = error?.error?.message || error?.message || `Error ${error.status}: ${error.message}`;
        }
      }

      console.error('Error capturado por interceptor:', {
        url: req.url,
        status: error.status,
        message: errorMessage,
        error: error.error
      });
      
      // Crear un error con más información
      const errorConInfo = new Error(errorMessage);
      (errorConInfo as any).status = error.status;
      (errorConInfo as any).error = error.error;
      return throwError(() => errorConInfo);
    })
  );
};
