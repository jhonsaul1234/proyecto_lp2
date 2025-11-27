import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { MaterialModule } from '../../material.module';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReservaService } from '../../providers/services/course/reserva.service';
import { EventoService } from '../../providers/services/course/evento.service';
import { CanchaService } from '../../providers/services/course/cancha.service';
import { PagoDetalleService } from '../../providers/services/course/pago-detalle.service';
import { Reserva } from '../../models/reserva';
import { Evento } from '../../models/evento.model';
import { Cancha } from '../../models/cancha.model';
import { PagoDetalle } from '../../models/pago-detalle.model';

@Component({
  selector: 'app-starter',
  imports: [
    MaterialModule,
    RouterModule,
    CommonModule,
  ],
  templateUrl: './starter.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class StarterComponent implements OnInit {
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

  constructor(
    private reservaService: ReservaService,
    private eventoService: EventoService,
    private canchaService: CanchaService,
    private pagoDetalleService: PagoDetalleService
  ) {}

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics(): void {
    this.isLoading = true;
    
    // Cargar reservas
    this.reservaService.getAll$().subscribe({
      next: (reservas: Reserva[]) => {
        this.totalReservas = reservas.length;
        const hoy = new Date().toISOString().split('T')[0];
        this.reservasHoy = reservas.filter(r => r.fecha === hoy).length;
        this.reservasPendientes = reservas.filter(r => r.estado === 'PENDIENTE').length;
        this.checkLoadingComplete();
      },
      error: () => this.checkLoadingComplete()
    });

    // Cargar eventos
    this.eventoService.getAll$().subscribe({
      next: (eventos: Evento[]) => {
        this.totalEventos = eventos.length;
        this.eventosActivos = eventos.filter(e => e.activo !== false).length;
        this.checkLoadingComplete();
      },
      error: () => this.checkLoadingComplete()
    });

    // Cargar canchas
    this.canchaService.getAll$().subscribe({
      next: (canchas: Cancha[]) => {
        this.totalCanchas = canchas.length;
        this.canchasDisponibles = canchas.filter(c => c.disponible !== false).length;
        this.checkLoadingComplete();
      },
      error: () => this.checkLoadingComplete()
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
        
        this.checkLoadingComplete();
      },
      error: () => this.checkLoadingComplete()
    });
  }

  private loadingChecks = 0;
  private checkLoadingComplete(): void {
    this.loadingChecks++;
    if (this.loadingChecks >= 4) {
      this.isLoading = false;
    }
  }

  formatearMoneda(valor: number): string {
    return `S/${valor.toFixed(2)}`;
  }
}
