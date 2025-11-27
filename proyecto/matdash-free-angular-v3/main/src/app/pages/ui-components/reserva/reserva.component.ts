import {Component, OnInit} from '@angular/core';
import {ReservaService} from "../../../providers/services/course/reserva.service";
import {Reserva} from "../../../models/reserva";
import {MatButton, MatButtonModule} from "@angular/material/button";
import {MatCard, MatCardContent, MatCardModule, MatCardTitle} from "@angular/material/card";
import {MatTableModule} from "@angular/material/table";
import {CommonModule} from "@angular/common";
import {MaterialModule} from "../../../material.module";
import {MatIconModule} from "@angular/material/icon";
import {MatMenuModule} from "@angular/material/menu";
import {MatDialog} from "@angular/material/dialog";

@Component({
  selector: 'app-reserva',
  imports: [
    MatButton,
    MatCard,
    MatCardContent,
    MatCardTitle,
    MatTableModule,
    CommonModule,
    MatCardModule,
    MaterialModule,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
  ],
  templateUrl: './reserva.component.html',
  styleUrl: './reserva.component.scss'
})
export class ReservaComponent implements OnInit {
  public reservas: Reserva[] = [];
  isLoading: boolean = false;
  displayedColumns: string[] = ['nombreUsuario', 'nombreCancha', 'fecha', 'horaInicio', 'horaFin', 'precioTotal', 'estado'];

  constructor(private reservaService: ReservaService,
              private dialog: MatDialog,) {
  }

  ngOnInit(): void {
    this.getReservas();
  }

  private getReservas(): void {
    this.isLoading = true;
    this.reservaService.getAll$().subscribe(response => {
      if (response && response.length > 0) {
        this.reservas = response;
        console.log(this.reservas);
        this.isLoading = false;
      } else {
        this.isLoading = false;
      }
    });
  }

  openCreateDialog() {
    // TODO: Implementar diálogo de creación de reserva
    console.log('Abrir diálogo de creación de reserva');
  }

  private createReserva(reserva: Reserva) {
    this.reservaService.add$(reserva).subscribe(response => {
      if (response) {
        this.getReservas();
      }
    });
  }

  cancelarReserva(id: number) {
    if (confirm('¿Está seguro de cancelar esta reserva?')) {
      this.reservaService.cancelarReserva(id).subscribe(() => {
        this.getReservas();
      });
    }
  }

  getEstadoClass(estado?: string): string {
    if (!estado) return '';
    return estado.toLowerCase().replace('_', '-');
  }
}

