import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ReservaService } from '../../providers/services/course/reserva.service';
import { EventoService } from '../../providers/services/course/evento.service';
import { CanchaService } from '../../providers/services/course/cancha.service';
import { PagoDetalleService } from '../../providers/services/course/pago-detalle.service';
import { Reserva } from '../../models/reserva';
import { Evento } from '../../models/evento.model';
import { Cancha } from '../../models/cancha.model';
import { PagoDetalle } from '../../models/pago-detalle.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatChipsModule,
    MatTooltipModule,
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit {
  // Estadísticas
  totalReservas: number = 0;
  reservasHoy: number = 0;
  reservasPendientes: number = 0;
  totalEventos: number = 0;
  eventosActivos: number = 0;
  totalCanchas: number = 0;
  canchasDisponibles: number = 0;
  ingresosHoy: number = 0;
  ingresosMes: number = 0;
  isLoading: boolean = true;

  // Datos recientes
  reservasRecientes: Reserva[] = [];
  eventosProximos: Evento[] = [];

  displayedColumns: string[] = ['id', 'cancha', 'usuario', 'fecha', 'estado', 'accion'];

  constructor(
    private reservaService: ReservaService,
    private eventoService: EventoService,
    private canchaService: CanchaService,
    private pagoDetalleService: PagoDetalleService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    let loadedCount = 0;
    const totalLoads = 4;

    const checkComplete = () => {
      loadedCount++;
      if (loadedCount >= totalLoads) {
        this.isLoading = false;
      }
    };

    // Cargar reservas
    this.reservaService.getAll$().subscribe({
      next: (reservas: Reserva[]) => {
        this.totalReservas = reservas.length;
        const hoy = new Date().toISOString().split('T')[0];
        this.reservasHoy = reservas.filter(r => r.fecha === hoy).length;
        this.reservasPendientes = reservas.filter(r => r.estado === 'PENDIENTE').length;
        
        // Últimas 5 reservas
        this.reservasRecientes = reservas
          .sort((a, b) => {
            const dateA = new Date(a.fecha || '').getTime();
            const dateB = new Date(b.fecha || '').getTime();
            return dateB - dateA;
          })
          .slice(0, 5);
        
        checkComplete();
      },
      error: () => checkComplete()
    });

    // Cargar eventos
    this.eventoService.getAll$().subscribe({
      next: (eventos: Evento[]) => {
        this.totalEventos = eventos.length;
        this.eventosActivos = eventos.filter(e => e.activo !== false).length;
        
        // Próximos eventos
        const hoy = new Date();
        this.eventosProximos = eventos
          .filter(e => {
            if (!e.fecha || e.activo === false) return false;
            const fechaEvento = new Date(e.fecha);
            return fechaEvento >= hoy;
          })
          .sort((a, b) => {
            const dateA = new Date(a.fecha || '').getTime();
            const dateB = new Date(b.fecha || '').getTime();
            return dateA - dateB;
          })
          .slice(0, 3);
        
        checkComplete();
      },
      error: () => checkComplete()
    });

    // Cargar canchas
    this.canchaService.getAll$().subscribe({
      next: (canchas: Cancha[]) => {
        this.totalCanchas = canchas.length;
        this.canchasDisponibles = canchas.filter(c => c.disponible !== false).length;
        checkComplete();
      },
      error: () => checkComplete()
    });

    // Cargar pagos
    this.pagoDetalleService.getAll$().subscribe({
      next: (pagos: PagoDetalle[]) => {
        const hoy = new Date();
        const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        
        this.ingresosHoy = pagos
          .filter(p => {
            if (!p.fechaPago) return false;
            const fechaPago = new Date(p.fechaPago);
            return fechaPago.toDateString() === hoy.toDateString() && p.estadoPago === 'PAGADO';
          })
          .reduce((sum, p) => sum + (p.monto || 0), 0);
        
        this.ingresosMes = pagos
          .filter(p => {
            if (!p.fechaPago) return false;
            const fechaPago = new Date(p.fechaPago);
            return fechaPago >= inicioMes && p.estadoPago === 'PAGADO';
          })
          .reduce((sum, p) => sum + (p.monto || 0), 0);
        
        checkComplete();
      },
      error: () => checkComplete()
    });
  }

  formatearMoneda(valor: number): string {
    return `S/${valor.toFixed(2)}`;
  }

  formatearFecha(fecha: string): string {
    if (!fecha) return '';
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  getEstadoClass(estado: string): string {
    switch(estado) {
      case 'CONFIRMADA':
      case 'COMPLETADA':
        return 'estado-success';
      case 'EN_PROCESO':
        return 'estado-warning';
      case 'CANCELADA':
        return 'estado-danger';
      default:
        return 'estado-default';
    }
  }
}

