export interface PagoDetalle {
  id?: number;
  reservaId?: number;
  monto?: number;
  metodoPago?: 'EFECTIVO' | 'TARJETA_CREDITO' | 'TARJETA_DEBITO' | 'TRANSFERENCIA_BANCARIA' | 'YAPE' | 'PAYPAL';
  estadoPago?: 'PENDIENTE' | 'EN_PROCESO' | 'PAGADO' | 'RECHAZADO' | 'REEMBOLSADO';
  fechaPago?: string;
  numeroTransaccion?: string;
  notas?: string;
  fechaCreacion?: string;
  fechaActualizacion?: string;
}




