import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EntityDataService } from '../../utils/entity-data.service';
import { END_POINTS } from '../../utils/end-points';
import { Evento } from '../../../models/evento.model';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EventoService extends EntityDataService<Evento[]> {
  constructor(protected override httpClient: HttpClient) {
    super(httpClient, 'eventos'); // Endpoint de eventos
  }

  public listarActivos(): Observable<Evento[]> {
    return this.httpClient.get<Evento[]>(
      `${environment.url}eventos/activos`
    );
  }
}

