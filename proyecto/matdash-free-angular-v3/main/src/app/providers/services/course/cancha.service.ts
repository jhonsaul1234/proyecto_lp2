import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { EntityDataService } from '../../utils/entity-data.service';
import { END_POINTS } from '../../utils/end-points';
import { Cancha } from "../../../models/cancha.model";
import { Observable } from "rxjs";
import { environment } from "../../../../environments/environment";

@Injectable({ providedIn: 'root' })
export class CanchaService extends EntityDataService<Cancha[]> {
  constructor(protected override httpClient: HttpClient) {
    super(httpClient, END_POINTS.cancha);
  }

  public buscarPorNombre(filtro: string): Observable<Cancha[]> {
    return this.httpClient.get<Cancha[]>(
      `${environment.url}${this.endPoint}/buscar?filtro=${encodeURIComponent(filtro)}`
    );
  }

  public listarDisponibles(): Observable<Cancha[]> {
    return this.httpClient.get<Cancha[]>(
      `${environment.url}${this.endPoint}/disponibles`
    );
  }
}





