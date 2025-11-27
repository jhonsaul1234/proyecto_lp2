import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from "../../../environments/environment";


export class EntityDataService<T> {

  constructor(
    protected httpClient: HttpClient,
    protected endPoint: string,
  ) {
  }

  // GET ALL - Obtener todos los registros
  public getAll$(): Observable<T> {
    return this.httpClient.get<T>(`${environment.url}${this.endPoint}`);
  }

  // GET BY ID - Obtener un registro por ID
  public getById$(id: string): Observable<T> {
    return this.httpClient.get<T>(`${environment.url}${this.endPoint}/${id}`);
  }

  // POST - Crear un nuevo registro
  public add$(entity: any): Observable<T> {
    return this.httpClient.post<T>(`${environment.url}${this.endPoint}`, entity);
  }

  // PUT - Actualizar un registro existente
  public update$(id: number | undefined, entity: any): Observable<T> {
    return this.httpClient.put<T>(`${environment.url}${this.endPoint}/${id}`, entity);
  }

  // DELETE - Eliminar un registro
  public delete$(id: number | undefined): Observable<any> {
    return this.httpClient.delete<any>(`${environment.url}${this.endPoint}/${id}`);
  }
}
