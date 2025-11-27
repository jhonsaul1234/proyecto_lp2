import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CanchaService } from '../../providers/services/course/cancha.service';
import { Cancha } from '../../models/cancha.model';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-canchas',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './canchas.component.html',
  styleUrl: './canchas.component.scss'
})
export class CanchasComponent implements OnInit {
  canchas: Cancha[] = [];
  canchasFiltradas: Cancha[] = [];
  isLoading: boolean = false;

  // Filtros
  filtroUbicacion = new FormControl('Todas las ubicaciones');
  filtroPrecio = new FormControl('Todos los precios');
  filtroDisponibilidad = new FormControl('Disponibilidad');
  busquedaTexto = new FormControl('');

  ubicaciones: string[] = ['Todas las ubicaciones'];
  precios: string[] = ['Todos los precios', 'S/0 - S/20', 'S/20 - S/30', 'S/30+'];
  disponibilidades: string[] = ['Disponibilidad', 'Disponible', 'No disponible'];

  constructor(private canchaService: CanchaService) {}

  ngOnInit(): void {
    this.loadCanchas();
    
    // Suscribirse a cambios en los filtros
    this.filtroUbicacion.valueChanges.subscribe(() => this.aplicarFiltros());
    this.filtroPrecio.valueChanges.subscribe(() => this.aplicarFiltros());
    this.filtroDisponibilidad.valueChanges.subscribe(() => this.aplicarFiltros());
    this.busquedaTexto.valueChanges.subscribe(() => this.aplicarFiltros());
  }

  loadCanchas(): void {
    this.isLoading = true;
    this.canchaService.getAll$().subscribe({
      next: (response: Cancha[]) => {
        this.canchas = response;
        this.extraerUbicaciones();
        this.aplicarFiltros();
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error al cargar canchas:', error);
        this.isLoading = false;
      }
    });
  }

  extraerUbicaciones(): void {
    const ubicacionesUnicas = new Set<string>();
    this.canchas.forEach(cancha => {
      if (cancha.ubicacion) {
        ubicacionesUnicas.add(cancha.ubicacion);
      }
    });
    this.ubicaciones = ['Todas las ubicaciones', ...Array.from(ubicacionesUnicas)];
  }

  aplicarFiltros(): void {
    let filtradas = [...this.canchas];

    // Búsqueda por texto
    const textoBusqueda = this.busquedaTexto.value?.toLowerCase().trim() || '';
    if (textoBusqueda) {
      filtradas = filtradas.filter(c => 
        c.nombre?.toLowerCase().includes(textoBusqueda) ||
        c.ubicacion?.toLowerCase().includes(textoBusqueda) ||
        c.descripcion?.toLowerCase().includes(textoBusqueda) ||
        c.tipo?.toLowerCase().includes(textoBusqueda)
      );
    }

    // Filtro por ubicación
    if (this.filtroUbicacion.value && this.filtroUbicacion.value !== 'Todas las ubicaciones') {
      filtradas = filtradas.filter(c => c.ubicacion === this.filtroUbicacion.value);
    }

    // Filtro por precio
    if (this.filtroPrecio.value && this.filtroPrecio.value !== 'Todos los precios') {
      const precio = this.filtroPrecio.value;
      if (precio === 'S/0 - S/20') {
        filtradas = filtradas.filter(c => (c.precioPorHora || 0) <= 20);
      } else if (precio === 'S/20 - S/30') {
        filtradas = filtradas.filter(c => (c.precioPorHora || 0) > 20 && (c.precioPorHora || 0) <= 30);
      } else if (precio === 'S/30+') {
        filtradas = filtradas.filter(c => (c.precioPorHora || 0) > 30);
      }
    }

    // Filtro por disponibilidad
    if (this.filtroDisponibilidad.value && this.filtroDisponibilidad.value !== 'Disponibilidad') {
      const disponible = this.filtroDisponibilidad.value === 'Disponible';
      filtradas = filtradas.filter(c => c.disponible === disponible);
    }

    this.canchasFiltradas = filtradas;
  }

  reservarCancha(cancha: Cancha): void {
    // Navegar a la página de reserva con el ID de la cancha
    // Esto se implementará en el componente de reserva
  }
}

