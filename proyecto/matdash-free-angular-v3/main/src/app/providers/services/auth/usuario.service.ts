import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Usuario {
  id?: number;
  email: string;
  nombre: string;
  apellido?: string;
  telefono?: string;
  username?: string;
}

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private baseUrl = `${environment.url}usuarios`;

  constructor(private http: HttpClient) {}

  buscarOCrear(email: string, nombre: string, telefono?: string): Observable<Usuario> {
    let params = new HttpParams()
      .set('email', email)
      .set('nombre', nombre);
    
    if (telefono) {
      params = params.set('telefono', telefono);
    }

    return this.http.post<Usuario>(`${this.baseUrl}/buscar-o-crear`, null, { params });
  }

  buscarPorEmail(email: string): Observable<Usuario> {
    const params = new HttpParams().set('email', email);
    return this.http.get<Usuario>(`${this.baseUrl}/por-email`, { params });
  }
}





