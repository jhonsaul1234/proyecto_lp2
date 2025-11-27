import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EventoService } from '../../providers/services/course/evento.service';
import { Evento } from '../../models/evento.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    MatCardModule, 
    MatButtonModule, 
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  eventos: Evento[] = [];
  isLoading: boolean = false;

  constructor(private eventoService: EventoService) {}

  ngOnInit(): void {
    this.loadEventos();
  }

  loadEventos(): void {
    this.isLoading = true;
    this.eventoService.listarActivos().subscribe({
      next: (eventos) => {
        this.eventos = eventos;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        // Si falla, usar eventos vacíos
        this.eventos = [];
      }
    });
  }

  formatearFecha(fecha: string): string {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  esEventoProximo(fecha: string): boolean {
    if (!fecha) return false;
    const fechaEvento = new Date(fecha);
    const hoy = new Date();
    const diferencia = fechaEvento.getTime() - hoy.getTime();
    const dias = diferencia / (1000 * 60 * 60 * 24);
    return dias >= 0 && dias <= 7; // Próximos 7 días
  }
}

