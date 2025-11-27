import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { EntityDataService } from '../../utils/entity-data.service';
import { END_POINTS } from '../../utils/end-points';
import { PagoDetalle } from "../../../models/pago-detalle.model";
import { Observable } from "rxjs";
import { environment } from "../../../../environments/environment";

@Injectable({ providedIn: 'root' })
export class PagoDetalleService extends EntityDataService<PagoDetalle[]> {
  constructor(protected override httpClient: HttpClient) {
    super(httpClient, END_POINTS.pagoDetalle);
  }

  public listarPorReserva(reservaId: number): Observable<PagoDetalle[]> {
    return this.httpClient.get<PagoDetalle[]>(
      `${environment.url}${this.endPoint}/reserva/${reservaId}`
    );
  }

  public guardarPagoDetalle(pagoDetalle: PagoDetalle): Observable<PagoDetalle> {
    return this.httpClient.post<PagoDetalle>(
      `${environment.url}${this.endPoint}`,
      pagoDetalle
    );
  }
}

