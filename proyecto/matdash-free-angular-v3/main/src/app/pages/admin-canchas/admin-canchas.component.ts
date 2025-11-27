import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CanchaService } from '../../providers/services/course/cancha.service';
import { Cancha } from '../../models/cancha.model';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { CanchaDialogComponent } from './cancha-dialog/cancha-dialog.component';

@Component({
  selector: 'app-admin-canchas',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatTooltipModule,
    MatDialogModule,
    MatChipsModule,
  ],
  templateUrl: './admin-canchas.component.html',
  styleUrl: './admin-canchas.component.scss',
})
export class AdminCanchasComponent implements OnInit {
  displayedColumns: string[] = [
    'id',
    'nombre',
    'tipo',
    'ubicacion',
    'precioPorHora',
    'capacidadJugadores',
    'disponible',
    'acciones',
  ];

  textoBusqueda = new FormControl('', { nonNullable: true });

  dataSource = new MatTableDataSource<Cancha>([]);
  canchas: Cancha[] = [];
  isLoading = false;

  constructor(
    private canchaService: CanchaService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.textoBusqueda.valueChanges.subscribe(() => this.aplicarFiltros());
    this.loadCanchas();
  }

  loadCanchas(): void {
    this.isLoading = true;
    this.canchaService.getAll$().subscribe({
      next: (canchas) => {
        this.canchas = canchas;
        this.dataSource.data = canchas;
        this.aplicarFiltros();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.snackBar.open(
          'No pudimos cargar las canchas. Inténtalo más tarde.',
          'Cerrar',
          { duration: 4000 }
        );
      },
    });
  }

  aplicarFiltros(): void {
    const texto = this.textoBusqueda.value.trim().toLowerCase();

    let filtradas = [...this.canchas];

    if (texto) {
      filtradas = filtradas.filter((c) => {
        const nombre = c.nombre || '';
        const tipo = c.tipo || '';
        const ubicacion = c.ubicacion || '';
        return (
          nombre.toLowerCase().includes(texto) ||
          tipo.toLowerCase().includes(texto) ||
          ubicacion.toLowerCase().includes(texto) ||
          `${c.id}`.includes(texto)
        );
      });
    }

    this.dataSource.data = filtradas;
  }

  crearCancha(): void {
    const dialogRef = this.dialog.open(CanchaDialogComponent, {
      width: '600px',
      data: {
        cancha: null,
        mode: 'create'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.canchaService.add$(result).subscribe({
          next: () => {
            this.snackBar.open(
              '✓ Cancha creada correctamente',
              'Cerrar',
              { 
                duration: 3000,
                panelClass: ['success-snackbar']
              }
            );
            this.loadCanchas();
          },
          error: (error) => {
            console.error('Error al crear cancha:', error);
            let mensaje = 'No pudimos crear la cancha. Inténtalo más tarde.';
            
            if (error?.error?.message) {
              mensaje = error.error.message;
            } else if (error?.message) {
              mensaje = error.message;
            } else if (error?.status === 401 || error?.status === 403) {
              mensaje = 'No tienes permisos para crear canchas.';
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

  editarCancha(cancha: Cancha): void {
    const dialogRef = this.dialog.open(CanchaDialogComponent, {
      width: '600px',
      data: {
        cancha: cancha,
        mode: 'edit'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && cancha.id) {
        this.canchaService.update$(cancha.id, result).subscribe({
          next: () => {
            this.snackBar.open(
              `✓ Cancha actualizada correctamente`,
              'Cerrar',
              { 
                duration: 3000,
                panelClass: ['success-snackbar']
              }
            );
            this.loadCanchas();
          },
          error: (error) => {
            console.error('Error al actualizar cancha:', error);
            let mensaje = 'No pudimos actualizar la cancha. Inténtalo más tarde.';
            
            if (error?.error?.message) {
              mensaje = error.error.message;
            } else if (error?.message) {
              mensaje = error.message;
            } else if (error?.status === 401 || error?.status === 403) {
              mensaje = 'No tienes permisos para editar canchas.';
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

  eliminarCancha(cancha: Cancha): void {
    if (!cancha.id) {
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Eliminar Cancha',
        message: `¿Estás seguro de que deseas eliminar la cancha "${cancha.nombre}"? Esta acción no se puede deshacer.`,
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        confirmColor: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && cancha.id) {
        this.canchaService.delete$(cancha.id).subscribe({
          next: () => {
            this.snackBar.open(
              `✓ Cancha eliminada correctamente`,
              'Cerrar',
              { 
                duration: 3000,
                panelClass: ['success-snackbar']
              }
            );
            this.loadCanchas();
          },
          error: (error) => {
            console.error('Error al eliminar cancha:', error);
            let mensaje = 'No pudimos eliminar la cancha. Inténtalo más tarde.';
            
            if (error?.error?.message) {
              mensaje = error.error.message;
            } else if (error?.message) {
              mensaje = error.message;
            } else if (error?.status === 401 || error?.status === 403) {
              mensaje = 'No tienes permisos para eliminar canchas.';
            } else if (error?.status === 409) {
              mensaje = 'No se puede eliminar la cancha porque tiene reservas asociadas.';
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
}

