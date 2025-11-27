import {Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {MaterialModule} from 'src/app/material.module';
import {AuthService} from "../../../providers/services/auth/auth.service";
import {AuthResponse} from "../../../models/auth.response.model";
import {finalize} from 'rxjs';

@Component({
  selector: 'app-side-login',
  imports: [CommonModule, RouterModule, MaterialModule, FormsModule, ReactiveFormsModule],
  templateUrl: './side-login.component.html',
})
export class AppSideLoginComponent {
  private authResponse = new AuthResponse();
  public isSubmitting = false;
  public errorMessage = '';
  public hidePassword = true;
  private returnUrl = '/admin/dashboard';

  constructor(private router: Router, private route: ActivatedRoute, private authService: AuthService) {
    this.route.queryParamMap.subscribe(params => {
      this.returnUrl = params.get('returnUrl') ?? '/admin/dashboard';
    });
  }

  form = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.minLength(3)]),
    password: new FormControl('', [Validators.required]),
  });

  get f() {
    return this.form.controls;
  }

  submit() {
    this.errorMessage = '';
    this.form.markAllAsTouched();

    if (this.form.invalid || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;

    this.authService.add$(this.form.value).pipe(
      finalize(() => this.isSubmitting = false)
    ).subscribe({
      next: (data: any) => {
        console.log('Login response:', data);
        if (data && data.token) {
          this.authResponse = data;
          this.authService.setSession(this.authResponse);
          // Redirigir según el rol del usuario
          if (this.authService.isAdmin()) {
            this.router.navigateByUrl(this.returnUrl);
          } else {
            // Si es cliente, redirigir a la página pública
            this.router.navigateByUrl('/inicio');
          }
        } else {
          this.errorMessage = 'Respuesta inválida del servidor';
        }
      },
      error: (error) => {
        console.error('Login error:', error);
        // Manejo de errores más específico
        if (error?.status === 0) {
          this.errorMessage = 'No se pudo conectar con el servidor. Asegúrate de que el backend esté corriendo en http://localhost:8080';
        } else if (error?.status === 401) {
          this.errorMessage = 'Usuario o contraseña incorrectos';
        } else if (error?.status === 500) {
          this.errorMessage = 'Error interno del servidor. Inténtalo más tarde.';
        } else {
          this.errorMessage = error?.error?.message || error?.message || 'No pudimos iniciar tu sesión. Inténtalo nuevamente.';
        }
      }
    });
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }
}
