import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ReservaService } from '../../providers/services/course/reserva.service';
import { Reserva } from '../../models/reserva';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-admin-reservas',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatTooltipModule,
    MatDialogModule,
  ],
  templateUrl: './admin-reservas.component.html',
  styleUrl: './admin-reservas.component.scss',
})
export class AdminReservasComponent implements OnInit {
  displayedColumns: string[] = [
    'id',
    'cancha',
    'usuario',
    'fecha',
    'horario',
    'estado',
    'precio',
    'acciones',
  ];

  estadoFiltro = new FormControl<'TODOS' | Reserva['estado']>('TODOS', {
    nonNullable: true,
  });
  textoBusqueda = new FormControl('', { nonNullable: true });

  dataSource = new MatTableDataSource<Reserva>([]);
  reservas: Reserva[] = [];
  isLoading = false;

  estadosDisponibles: Array<{ value: Reserva['estado']; label: string }> = [
    { value: 'PENDIENTE', label: 'Pendiente' },
    { value: 'CONFIRMADA', label: 'Confirmada' },
    { value: 'EN_PROCESO', label: 'En proceso' },
    { value: 'COMPLETADA', label: 'Completada' },
    { value: 'CANCELADA', label: 'Cancelada' },
  ];

  constructor(
    private reservaService: ReservaService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.estadoFiltro.valueChanges.subscribe(() => this.aplicarFiltros());
    this.textoBusqueda.valueChanges.subscribe(() => this.aplicarFiltros());
    this.loadReservas();
  }

  loadReservas(): void {
    this.isLoading = true;
    this.reservaService.getAll$().subscribe({
      next: (reservas) => {
        this.reservas = reservas;
        this.dataSource.data = reservas;
        this.aplicarFiltros();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.snackBar.open(
          'No pudimos cargar las reservas. Inténtalo más tarde.',
          'Cerrar',
          { duration: 4000 }
        );
      },
    });
  }

  aplicarFiltros(): void {
    const estadoSeleccionado = this.estadoFiltro.value;
    const texto = this.textoBusqueda.value.trim().toLowerCase();

    let filtradas = [...this.reservas];

    if (estadoSeleccionado && estadoSeleccionado !== 'TODOS') {
      filtradas = filtradas.filter((r) => r.estado === estadoSeleccionado);
    }

    if (texto) {
      filtradas = filtradas.filter((r) => {
        const cancha = r.nombreCancha || '';
        const usuario = r.nombreUsuario || '';
        return (
          cancha.toLowerCase().includes(texto) ||
          usuario.toLowerCase().includes(texto) ||
          `${r.id}`.includes(texto)
        );
      });
    }

    this.dataSource.data = filtradas;
  }

  cancelarReserva(reserva: Reserva): void {
    if (!reserva.id) {
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Cancelar Reserva',
        message: `¿Estás seguro de que deseas cancelar la reserva #${reserva.id}?`,
        confirmText: 'Cancelar Reserva',
        cancelText: 'No, mantener',
        confirmColor: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.reservaService.cancelarReserva(reserva.id!).subscribe({
          next: (reservaActualizada) => {
            this.snackBar.open(
              `✓ Reserva #${reserva.id} cancelada correctamente`,
              'Cerrar',
              { 
                duration: 3000,
                panelClass: ['success-snackbar']
              }
            );
            // Actualizar la reserva con los datos devueltos del servidor
            this.reservas = this.reservas.map((r) =>
              r.id === reserva.id ? reservaActualizada : r
            );
            this.aplicarFiltros();
          },
          error: (error) => {
            console.error('Error al cancelar reserva:', error);
            let mensaje = 'No pudimos cancelar la reserva. Inténtalo más tarde.';
            
            if (error?.error?.message) {
              mensaje = error.error.message;
            } else if (error?.error?.error) {
              mensaje = error.error.error;
            } else if (error?.message) {
              mensaje = error.message;
            } else if (error?.status === 401) {
              mensaje = 'No autorizado. Por favor, inicia sesión nuevamente.';
            } else if (error?.status === 403) {
              mensaje = 'No tienes permisos para cancelar esta reserva.';
            } else if (error?.status === 404) {
              mensaje = 'La reserva no fue encontrada.';
            } else if (error?.status === 500) {
              mensaje = 'Error del servidor. Por favor, intenta más tarde.';
            }
            
            this.snackBar.open(
              `✗ ${mensaje}`,
              'Cerrar',
              { 
                duration: 5000,
                panelClass: ['error-snackbar']
              }
            );
          },
        });
      }
    });
  }

  confirmarReserva(reserva: Reserva): void {
    if (!reserva.id) {
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirmar Reserva',
        message: `¿Estás seguro de que deseas confirmar la reserva #${reserva.id}?`,
        confirmText: 'Confirmar Reserva',
        cancelText: 'Cancelar',
        confirmColor: 'primary'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.reservaService.confirmarReserva(reserva.id!).subscribe({
          next: (reservaActualizada) => {
            this.snackBar.open(
              `✓ Reserva #${reserva.id} confirmada correctamente`,
              'Cerrar',
              { 
                duration: 3000,
                panelClass: ['success-snackbar']
              }
            );
            // Actualizar la reserva con los datos devueltos del servidor
            this.reservas = this.reservas.map((r) =>
              r.id === reserva.id ? reservaActualizada : r
            );
            this.aplicarFiltros();
          },
          error: (error) => {
            console.error('Error al confirmar reserva:', error);
            let mensaje = 'No pudimos confirmar la reserva. Inténtalo más tarde.';
            
            if (error?.error?.message) {
              mensaje = error.error.message;
            } else if (error?.error?.error) {
              mensaje = error.error.error;
            } else if (error?.message) {
              mensaje = error.message;
            } else if (error?.status === 401) {
              mensaje = 'No autorizado. Por favor, inicia sesión nuevamente.';
            } else if (error?.status === 403) {
              mensaje = 'No tienes permisos para confirmar esta reserva.';
            } else if (error?.status === 404) {
              mensaje = 'La reserva no fue encontrada.';
            } else if (error?.status === 500) {
              mensaje = 'Error del servidor. Por favor, intenta más tarde.';
            }
            
            this.snackBar.open(
              `✗ ${mensaje}`,
              'Cerrar',
              { 
                duration: 5000,
                panelClass: ['error-snackbar']
              }
            );
          },
        });
      }
    });
  }

  getEstadoChipClass(estado: Reserva['estado']): string {
    switch (estado) {
      case 'CONFIRMADA':
      case 'COMPLETADA':
        return 'chip-success';
      case 'EN_PROCESO':
        return 'chip-warning';
      case 'CANCELADA':
        return 'chip-danger';
      default:
        return 'chip-default';
    }
  }
}

