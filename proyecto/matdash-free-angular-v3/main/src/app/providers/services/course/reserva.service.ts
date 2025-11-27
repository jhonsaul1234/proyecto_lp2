import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { EntityDataService } from '../../utils/entity-data.service';
import { END_POINTS } from '../../utils/end-points';
import { Reserva } from "../../../models/reserva";
import { Observable } from "rxjs";
import { environment } from "../../../../environments/environment";

@Injectable({ providedIn: 'root' })
export class ReservaService extends EntityDataService<Reserva[]> {
  constructor(protected override httpClient: HttpClient) {
    super(httpClient, END_POINTS.reserva);
  }

  public listarPorUsuario(usuarioId: number): Observable<Reserva[]> {
    return this.httpClient.get<Reserva[]>(
      `${environment.url}${this.endPoint}/usuario/${usuarioId}`
    );
  }

  public listarPorCancha(canchaId: number): Observable<Reserva[]> {
    return this.httpClient.get<Reserva[]>(
      `${environment.url}${this.endPoint}/cancha/${canchaId}`
    );
  }

  public cancelarReserva(id: number): Observable<Reserva> {
    return this.httpClient.put<Reserva>(
      `${environment.url}${this.endPoint}/${id}/cancelar`,
      {}
    );
  }

  public confirmarReserva(id: number): Observable<Reserva> {
    return this.httpClient.put<Reserva>(
      `${environment.url}${this.endPoint}/${id}/confirmar`,
      {}
    );
  }

  public guardarReserva(reserva: Reserva): Observable<Reserva> {
    return this.httpClient.post<Reserva>(
      `${environment.url}${this.endPoint}`,
      reserva
    );
  }
}

