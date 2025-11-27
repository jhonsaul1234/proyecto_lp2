export interface Reserva {
  id?: number;
  usuarioId?: number;
  canchaId?: number;
  fecha?: string;
  horaInicio?: string;
  horaFin?: string;
  estado?: 'PENDIENTE' | 'CONFIRMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA';
  precioTotal?: number;
  notas?: string;
  nombreUsuario?: string;
  emailUsuario?: string;
  nombreCancha?: string;
  tipoCancha?: string;
  ubicacionCancha?: string;
  fechaCreacion?: string;
  fechaActualizacion?: string;
}





