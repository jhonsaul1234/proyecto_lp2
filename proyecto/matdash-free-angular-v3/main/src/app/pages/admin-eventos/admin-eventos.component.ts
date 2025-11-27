import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EventoService } from '../../providers/services/course/evento.service';
import { Evento } from '../../models/evento.model';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-admin-eventos',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,
    MatSnackBarModule,
    MatTableModule,
    MatChipsModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './admin-eventos.component.html',
  styleUrl: './admin-eventos.component.scss',
})
export class AdminEventosComponent implements OnInit {
  eventos: Evento[] = [];
  eventoForm: FormGroup;
  mostrarFormulario: boolean = false;
  eventoEditando: Evento | null = null;
  isLoading: boolean = false;

  displayedColumns: string[] = ['titulo', 'fecha', 'ubicacion', 'activo', 'acciones'];

  constructor(
    private fb: FormBuilder,
    private eventoService: EventoService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.eventoForm = this.fb.group({
      titulo: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]],
      fecha: ['', [Validators.required]],
      horaInicio: [''],
      horaFin: [''],
      ubicacion: [''],
      imagenUri: [''],
      activo: [true],
    });
  }

  ngOnInit(): void {
    this.loadEventos();
  }

  loadEventos(): void {
    this.isLoading = true;
    this.eventoService.getAll$().subscribe({
      next: (eventos) => {
        this.eventos = eventos;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.snackBar.open('Error al cargar eventos', 'Cerrar', { duration: 3000 });
      },
    });
  }

  nuevoEvento(): void {
    this.eventoEditando = null;
    this.eventoForm.reset({ activo: true });
    this.mostrarFormulario = true;
  }

  editarEvento(evento: Evento): void {
    this.eventoEditando = evento;
    this.eventoForm.patchValue({
      titulo: evento.titulo,
      descripcion: evento.descripcion,
      fecha: evento.fecha ? new Date(evento.fecha) : '',
      horaInicio: evento.horaInicio || '',
      horaFin: evento.horaFin || '',
      ubicacion: evento.ubicacion || '',
      imagenUri: evento.imagenUri || '',
      activo: evento.activo !== false,
    });
    this.mostrarFormulario = true;
  }

  cancelarEdicion(): void {
    this.mostrarFormulario = false;
    this.eventoEditando = null;
    this.eventoForm.reset();
  }

  guardarEvento(): void {
    if (this.eventoForm.invalid) {
      this.eventoForm.markAllAsTouched();
      return;
    }

    const eventoData: Evento = {
      ...this.eventoForm.value,
      fecha: this.eventoForm.value.fecha.toISOString().split('T')[0],
    };

    if (this.eventoEditando?.id) {
      // Actualizar
      this.eventoService.update$(this.eventoEditando.id, eventoData).subscribe({
        next: () => {
          this.snackBar.open('Evento actualizado correctamente', 'Cerrar', { duration: 3000 });
          this.cancelarEdicion();
          this.loadEventos();
        },
        error: () => {
          this.snackBar.open('Error al actualizar evento', 'Cerrar', { duration: 3000 });
        },
      });
    } else {
      // Crear
      this.eventoService.add$(eventoData).subscribe({
        next: () => {
          this.snackBar.open('Evento creado correctamente', 'Cerrar', { duration: 3000 });
          this.cancelarEdicion();
          this.loadEventos();
        },
        error: () => {
          this.snackBar.open('Error al crear evento', 'Cerrar', { duration: 3000 });
        },
      });
    }
  }

  eliminarEvento(evento: Evento): void {
    if (!evento.id) return;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Eliminar Evento',
        message: `¿Estás seguro de que deseas eliminar el evento "${evento.titulo}"? Esta acción no se puede deshacer.`,
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        confirmColor: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.eventoService.delete$(evento.id).subscribe({
          next: () => {
            this.snackBar.open(
              `✓ Evento "${evento.titulo}" eliminado correctamente`,
              'Cerrar',
              { 
                duration: 3000,
                panelClass: ['success-snackbar']
              }
            );
            this.loadEventos();
          },
          error: (error) => {
            const mensaje = error?.error?.message || 'Error al eliminar evento';
            this.snackBar.open(
              `✗ ${mensaje}`,
              'Cerrar',
              { 
                duration: 4000,
                panelClass: ['error-snackbar']
              }
            );
          },
        });
      }
    });
  }
}

