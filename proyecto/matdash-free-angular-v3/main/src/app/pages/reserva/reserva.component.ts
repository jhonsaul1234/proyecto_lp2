import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CanchaService } from '../../providers/services/course/cancha.service';
import { ReservaService } from '../../providers/services/course/reserva.service';
import { UsuarioService } from '../../providers/services/auth/usuario.service';
import { PagoDetalleService } from '../../providers/services/course/pago-detalle.service';
import { Cancha } from '../../models/cancha.model';
import { Reserva } from '../../models/reserva';
import { PagoDetalle } from '../../models/pago-detalle.model';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatStepperModule } from '@angular/material/stepper';

@Component({
  selector: 'app-reserva',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatStepperModule
  ],
  templateUrl: './reserva.component.html',
  styleUrl: './reserva.component.scss'
})
export class ReservaComponent implements OnInit {
  pasoActual: number = 1;
  totalPasos: number = 4;
  
  canchas: Cancha[] = [];
  canchaSeleccionada: Cancha | null = null;
  fechaSeleccionada: Date | null = null;
  horarioSeleccionado: string = '';
  
  horariosDisponibles: string[] = [
    '08:00 - 09:00', '09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00',
    '12:00 - 13:00', '13:00 - 14:00', '14:00 - 15:00', '15:00 - 16:00',
    '16:00 - 17:00', '17:00 - 18:00', '18:00 - 19:00', '19:00 - 20:00'
  ];
  
  horariosReservados: string[] = [];
  
  contactoForm: FormGroup;
  metodoPagoSeleccionado: string = '';
  metodoPagoDisplay: string = ''; // Para mostrar el nombre amigable del método de pago
  
  // Formularios de pago
  tarjetaForm: FormGroup;
  yapeForm: FormGroup;
  codigoYapeEnviado: boolean = false;
  codigoYapeVerificado: boolean = false;
  
  precioTotal: number = 0;
  numeroReserva: string = '';
  mesActual: string = '';
  diasSemana: string[] = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];
  fechaCalendario: Date = new Date();

  constructor(
    private fb: FormBuilder,
    private canchaService: CanchaService,
    private reservaService: ReservaService,
    private usuarioService: UsuarioService,
    private pagoDetalleService: PagoDetalleService,
    private route: ActivatedRoute,
    public router: Router
  ) {
    this.contactoForm = this.fb.group({
      nombreCompleto: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required]]
    });
    
    // Formulario de tarjeta
    this.tarjetaForm = this.fb.group({
      numeroTarjeta: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      nombreTitular: ['', [Validators.required]],
      fechaVencimiento: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]]
    });
    
    // Formulario de Yape
    this.yapeForm = this.fb.group({
      numeroTelefono: ['', [Validators.required, Validators.pattern(/^9\d{8}$/)]],
      codigoVerificacion: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
    
    this.actualizarMesActual();
  }

  ngOnInit(): void {
    this.loadCanchas();
    
    // Verificar si hay un canchaId en los query params
    this.route.queryParams.subscribe(params => {
      if (params['canchaId']) {
        this.seleccionarCanchaPorId(Number(params['canchaId']));
      }
    });
  }

  actualizarMesActual(): void {
    const opciones: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' };
    this.mesActual = this.fechaCalendario.toLocaleDateString('es-ES', opciones);
    this.mesActual = this.mesActual.charAt(0).toUpperCase() + this.mesActual.slice(1);
  }

  mesAnterior(): void {
    this.fechaCalendario = new Date(this.fechaCalendario.getFullYear(), this.fechaCalendario.getMonth() - 1, 1);
    this.actualizarMesActual();
  }

  mesSiguiente(): void {
    this.fechaCalendario = new Date(this.fechaCalendario.getFullYear(), this.fechaCalendario.getMonth() + 1, 1);
    this.actualizarMesActual();
  }

  loadCanchas(): void {
    this.canchaService.listarDisponibles().subscribe({
      next: (response: Cancha[]) => {
        this.canchas = response;
      },
      error: (error: any) => {
        console.error('Error al cargar canchas:', error);
      }
    });
  }

  seleccionarCanchaPorId(canchaId: number): void {
    const cancha = this.canchas.find(c => c.id === canchaId);
    if (cancha) {
      this.canchaSeleccionada = cancha;
      this.precioTotal = cancha.precioPorHora || 0;
      this.pasoActual = 2;
    }
  }

  seleccionarCancha(cancha: Cancha): void {
    this.canchaSeleccionada = cancha;
    this.precioTotal = cancha.precioPorHora || 0;
    // Limpiar selecciones anteriores
    this.fechaSeleccionada = null;
    this.horarioSeleccionado = '';
    this.horariosReservados = [];
    this.siguientePaso();
  }

  seleccionarFecha(fecha: Date): void {
    this.fechaSeleccionada = fecha;
    // Limpiar selección de horario anterior
    this.horarioSeleccionado = '';
    // Cargar horarios disponibles para esta fecha
    this.cargarHorariosDisponibles();
    this.siguientePaso();
  }

  cargarHorariosDisponibles(): void {
    if (!this.canchaSeleccionada || !this.fechaSeleccionada) {
      this.horariosReservados = [];
      return;
    }
    
    // Limpiar horarios reservados previos
    this.horariosReservados = [];
    
    // Formatear fecha para el backend (YYYY-MM-DD)
    const fechaFormateada = this.formatearFechaParaBackend(this.fechaSeleccionada);
    const fechaSeleccionada = new Date(this.fechaSeleccionada);
    
    // Cargar todas las reservas de la cancha
    this.reservaService.listarPorCancha(this.canchaSeleccionada.id!).subscribe({
      next: (reservas: Reserva[]) => {
        // Filtrar reservas del día seleccionado y que no estén canceladas
        const reservasDelDia = reservas.filter((r: Reserva) => {
          if (!r.fecha || r.estado === 'CANCELADA') return false;
          
          // Comparar fechas (puede venir como string o Date)
          const fechaReserva = typeof r.fecha === 'string' 
            ? new Date(r.fecha + 'T00:00:00') 
            : new Date(r.fecha);
          
          return fechaReserva.getFullYear() === fechaSeleccionada.getFullYear() &&
                 fechaReserva.getMonth() === fechaSeleccionada.getMonth() &&
                 fechaReserva.getDate() === fechaSeleccionada.getDate();
        });
        
        // Extraer y normalizar horarios reservados
        this.horariosReservados = reservasDelDia
          .map((r: Reserva) => {
            if (r.horaInicio && r.horaFin) {
              // Normalizar formato de hora (asegurar formato HH:MM)
              const horaInicio = this.normalizarHora(r.horaInicio);
              const horaFin = this.normalizarHora(r.horaFin);
              return `${horaInicio} - ${horaFin}`;
            }
            return null;
          })
          .filter((h: string | null): h is string => h !== null);
        
        console.log('Horarios reservados para', fechaFormateada, ':', this.horariosReservados);
      },
      error: (error: any) => {
        console.error('Error al cargar horarios reservados:', error);
        this.horariosReservados = [];
      }
    });
  }

  formatearFechaParaBackend(fecha: Date): string {
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${año}-${mes}-${dia}`;
  }

  normalizarHora(hora: string): string {
    // Convertir "9:00" a "09:00" o mantener "09:00" como está
    if (!hora) return '';
    
    // Remover segundos si existen (ej: "09:00:00" -> "09:00")
    let horaSinSegundos = hora;
    if (hora.includes(':') && hora.split(':').length === 3) {
      const partes = hora.split(':');
      horaSinSegundos = `${partes[0]}:${partes[1]}`;
    }
    
    // Si ya tiene formato HH:MM, retornarlo
    if (horaSinSegundos.match(/^\d{2}:\d{2}$/)) {
      return horaSinSegundos;
    }
    
    // Si tiene formato H:MM o H:M, agregar cero al inicio
    const partes = horaSinSegundos.split(':');
    if (partes.length === 2) {
      const horas = partes[0].padStart(2, '0');
      const minutos = partes[1].padStart(2, '0');
      return `${horas}:${minutos}`;
    }
    
    return horaSinSegundos;
  }

  seleccionarHorario(horario: string): void {
    // No permitir seleccionar horarios reservados
    if (this.estaReservado(horario)) {
      alert('Este horario ya está reservado. Por favor, selecciona otro horario.');
      return;
    }
    
    this.horarioSeleccionado = horario;
    this.siguientePaso();
  }

  estaReservado(horario: string): boolean {
    // Normalizar el horario antes de comparar
    const horarioNormalizado = this.normalizarHorario(horario);
    return this.horariosReservados.some(hr => {
      const hrNormalizado = this.normalizarHorario(hr);
      return hrNormalizado === horarioNormalizado;
    });
  }

  normalizarHorario(horario: string): string {
    // Normalizar formato "09:00 - 10:00" o "9:00 - 10:00"
    if (!horario) return '';
    
    const partes = horario.split(' - ');
    if (partes.length === 2) {
      const inicio = this.normalizarHora(partes[0].trim());
      const fin = this.normalizarHora(partes[1].trim());
      return `${inicio} - ${fin}`;
    }
    
    return horario;
  }

  siguientePaso(): void {
    if (this.pasoActual < this.totalPasos) {
      this.pasoActual++;
    }
  }

  pasoAnterior(): void {
    if (this.pasoActual > 1) {
      this.pasoActual--;
    }
  }

  seleccionarMetodoPago(metodo: string): void {
    this.metodoPagoSeleccionado = metodo;
    // Resetear formularios
    this.tarjetaForm.reset();
    this.yapeForm.reset();
    this.codigoYapeEnviado = false;
    this.codigoYapeVerificado = false;
    
    // Mapear para mostrar en la confirmación
    switch(metodo) {
      case 'EFECTIVO':
        this.metodoPagoDisplay = 'Efectivo';
        break;
      case 'TARJETA_CREDITO':
      case 'TARJETA_DEBITO':
        this.metodoPagoDisplay = 'Tarjeta de Crédito/Débito';
        break;
      case 'YAPE':
        this.metodoPagoDisplay = 'Yape';
        break;
      case 'TRANSFERENCIA_BANCARIA':
        this.metodoPagoDisplay = 'Transferencia Bancaria';
        break;
      default:
        this.metodoPagoDisplay = metodo;
    }
  }
  
  enviarCodigoYape(): void {
    if (this.yapeForm.get('numeroTelefono')?.valid) {
      // Simular envío de código
      this.codigoYapeEnviado = true;
      alert('Código de verificación enviado a ' + this.yapeForm.get('numeroTelefono')?.value);
      // En producción, aquí se enviaría el código real
    }
  }
  
  verificarCodigoYape(): void {
    if (this.yapeForm.get('codigoVerificacion')?.valid) {
      // Simular verificación (en producción validar con backend)
      const codigo = this.yapeForm.get('codigoVerificacion')?.value;
      if (codigo === '123456') { // Código de prueba
        this.codigoYapeVerificado = true;
        alert('Código verificado correctamente');
      } else {
        alert('Código incorrecto. Intenta con: 123456');
      }
    }
  }
  
  formatearNumeroTarjeta(event: any): void {
    let value = event.target.value.replace(/\s/g, '');
    if (value.length > 16) {
      value = value.substring(0, 16);
    }
    // Agregar espacios cada 4 dígitos
    value = value.match(/.{1,4}/g)?.join(' ') || value;
    this.tarjetaForm.patchValue({ numeroTarjeta: value }, { emitEvent: false });
  }
  
  formatearFechaVencimiento(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    this.tarjetaForm.patchValue({ fechaVencimiento: value }, { emitEvent: false });
  }
  
  puedeConfirmarPago(): boolean {
    if (!this.metodoPagoSeleccionado) return false;
    
    switch(this.metodoPagoSeleccionado) {
      case 'EFECTIVO':
        return true;
      case 'TARJETA_CREDITO':
      case 'TARJETA_DEBITO':
        return this.tarjetaForm.valid;
      case 'YAPE':
        return !!(this.codigoYapeVerificado && this.yapeForm.get('numeroTelefono')?.valid);
      default:
        return true;
    }
  }

  confirmarPago(): void {
    if (this.contactoForm.valid && this.canchaSeleccionada && this.fechaSeleccionada && this.horarioSeleccionado) {
      const nombreCompleto = this.contactoForm.get('nombreCompleto')?.value || '';
      const email = this.contactoForm.get('email')?.value || '';
      const telefono = this.contactoForm.get('telefono')?.value || '';
      
      // Primero buscar o crear el usuario
      this.usuarioService.buscarOCrear(email, nombreCompleto, telefono).subscribe({
        next: (usuario) => {
          // Una vez que tenemos el usuario, crear la reserva
          if (!this.canchaSeleccionada || !this.fechaSeleccionada || !usuario.id) {
            alert('Error: Faltan datos necesarios para crear la reserva');
            return;
          }
          
          const [horaInicio, horaFin] = this.horarioSeleccionado.split(' - ');
          
          // Normalizar las horas antes de enviar (asegurar formato HH:MM)
          const horaInicioNormalizada = this.normalizarHora(horaInicio.trim());
          const horaFinNormalizada = this.normalizarHora(horaFin.trim());
          
          const reserva: Reserva = {
            usuarioId: usuario.id,
            canchaId: this.canchaSeleccionada.id!,
            fecha: this.fechaSeleccionada.toISOString().split('T')[0],
            horaInicio: horaInicioNormalizada,
            horaFin: horaFinNormalizada,
            precioTotal: this.precioTotal,
            estado: 'PENDIENTE'
          };

          this.reservaService.guardarReserva(reserva).subscribe({
            next: (response: Reserva) => {
              // Generar número de reserva basado en el ID de la reserva
              this.numeroReserva = 'RES-' + (response.id || Math.random().toString(36).substring(2, 12).toUpperCase());
              
              // Crear el registro de pago detalle
              if (response.id && this.metodoPagoSeleccionado) {
                const pagoDetalle: PagoDetalle = {
                  reservaId: response.id,
                  monto: this.precioTotal,
                  metodoPago: this.mapearMetodoPago(this.metodoPagoSeleccionado),
                  estadoPago: 'PAGADO', // Cuando se confirma, el pago se marca como pagado
                  numeroTransaccion: 'TXN-' + Date.now().toString(),
                  notas: `Pago de reserva ${this.numeroReserva} - Método: ${this.metodoPagoSeleccionado}`
                };

                this.pagoDetalleService.guardarPagoDetalle(pagoDetalle).subscribe({
                  next: (pagoResponse: PagoDetalle) => {
                    console.log('Pago registrado exitosamente:', pagoResponse);
                    this.pasoActual = 5; // Mostrar confirmación
                  },
                  error: (pagoError: any) => {
                    console.error('Error al registrar el pago:', pagoError);
                    // Aún así mostrar la confirmación, pero el pago no se registró
                    // El usuario ya tiene su reserva, solo falta el registro del pago
                    let mensaje = 'La reserva se creó exitosamente, pero hubo un problema al registrar el pago.';
                    if (pagoError?.error?.message) {
                      mensaje += ` Error: ${pagoError.error.message}`;
                    }
                    console.warn(mensaje + ' ID de reserva:', response.id);
                    alert(`⚠️ ${mensaje} Por favor, contacta con soporte para completar el pago.`);
                    this.pasoActual = 5;
                  }
                });
              } else {
                // Si no hay método de pago o ID de reserva, solo mostrar confirmación
                this.pasoActual = 5;
              }
            },
            error: (error: any) => {
              console.error('Error al crear reserva:', error);
              let mensaje = 'Error al crear la reserva. Por favor, intenta nuevamente.';
              
              if (error?.error?.message) {
                mensaje = error.error.message;
              } else if (error?.message) {
                mensaje = error.message;
              } else if (error?.status === 401) {
                mensaje = 'No autorizado. Las reservas son públicas, por favor verifica tu conexión o intenta nuevamente.';
              } else if (error?.status === 403) {
                mensaje = 'Acceso prohibido. Por favor, verifica tus permisos.';
              } else if (error?.status === 500) {
                mensaje = 'Error del servidor. Por favor, intenta nuevamente más tarde.';
              }
              
              alert(`✗ ${mensaje}`);
            }
          });
        },
        error: (error: any) => {
          console.error('Error al buscar/crear usuario:', error);
          let mensaje = 'Error al procesar la información del usuario. Por favor, intenta nuevamente.';
          
          if (error?.error?.message) {
            mensaje = error.error.message;
          } else if (error?.message) {
            mensaje = error.message;
          } else if (error?.status === 401) {
            mensaje = 'No autorizado. Por favor, verifica que estés registrado correctamente.';
          } else if (error?.status === 500) {
            mensaje = 'Error del servidor. Por favor, intenta nuevamente más tarde.';
          }
          
          alert(`✗ ${mensaje}`);
        }
      });
    }
  }

  formatearFecha(fecha: Date): string {
    const opciones: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return fecha.toLocaleDateString('es-ES', opciones);
  }

  obtenerDiasDelMes(): Date[] {
    const año = this.fechaCalendario.getFullYear();
    const mes = this.fechaCalendario.getMonth();
    const primerDia = new Date(año, mes, 1);
    const ultimoDia = new Date(año, mes + 1, 0);
    const dias: Date[] = [];
    
    // Agregar días del mes anterior para completar la primera semana
    const diaSemanaPrimerDia = primerDia.getDay();
    for (let i = diaSemanaPrimerDia - 1; i >= 0; i--) {
      const fecha = new Date(año, mes, -i);
      dias.push(fecha);
    }
    
    // Agregar días del mes actual
    for (let i = 1; i <= ultimoDia.getDate(); i++) {
      dias.push(new Date(año, mes, i));
    }
    
    // Agregar días del mes siguiente para completar la última semana
    const diasRestantes = 42 - dias.length; // 6 semanas * 7 días
    for (let i = 1; i <= diasRestantes && i <= 7; i++) {
      dias.push(new Date(año, mes + 1, i));
    }
    
    return dias;
  }

  esFechaSeleccionada(fecha: Date): boolean {
    if (!this.fechaSeleccionada) return false;
    return fecha.toDateString() === this.fechaSeleccionada.toDateString();
  }

  esFechaPasada(fecha: Date): boolean {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    fecha.setHours(0, 0, 0, 0);
    return fecha < hoy;
  }

  esOtroMes(fecha: Date): boolean {
    return fecha.getMonth() !== this.fechaCalendario.getMonth() || 
           fecha.getFullYear() !== this.fechaCalendario.getFullYear();
  }

  nuevaReserva(): void {
    this.pasoActual = 1;
    this.canchaSeleccionada = null;
    this.fechaSeleccionada = null;
    this.horarioSeleccionado = '';
    this.contactoForm.reset();
    this.tarjetaForm.reset();
    this.yapeForm.reset();
    this.metodoPagoSeleccionado = '';
    this.numeroReserva = '';
    this.codigoYapeEnviado = false;
    this.codigoYapeVerificado = false;
  }

  mapearMetodoPago(metodo: string): 'EFECTIVO' | 'TARJETA_CREDITO' | 'TARJETA_DEBITO' | 'TRANSFERENCIA_BANCARIA' | 'YAPE' | 'PAYPAL' {
    switch(metodo.toUpperCase()) {
      case 'EFECTIVO':
        return 'EFECTIVO';
      case 'TARJETA_CREDITO':
        return 'TARJETA_CREDITO';
      case 'TARJETA_DEBITO':
      case 'TARJETA_CREDITO/DEBITO':
      case 'TARJETA_CREDITO/DÉBITO':
        return 'TARJETA_DEBITO';
      case 'YAPE':
        return 'YAPE';
      case 'TRANSFERENCIA_BANCARIA':
        return 'TRANSFERENCIA_BANCARIA';
      default:
        return 'EFECTIVO';
    }
  }
}

