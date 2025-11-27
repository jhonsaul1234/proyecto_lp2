export interface Evento {
  id?: number;
  titulo: string;
  descripcion: string;
  fecha: string;
  horaInicio?: string;
  horaFin?: string;
  ubicacion?: string;
  imagenUri?: string;
  activo?: boolean;
  fechaCreacion?: string;
  fechaModificacion?: string;
}

