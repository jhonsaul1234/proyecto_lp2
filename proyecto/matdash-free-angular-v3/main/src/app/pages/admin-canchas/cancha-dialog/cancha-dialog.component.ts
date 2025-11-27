import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CommonModule } from '@angular/common';
import { Cancha } from '../../../models/cancha.model';

export interface CanchaDialogData {
  cancha: Cancha | null;
  mode: 'create' | 'edit';
}

@Component({
  selector: 'app-cancha-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatCheckboxModule,
  ],
  templateUrl: './cancha-dialog.component.html',
  styleUrl: './cancha-dialog.component.scss'
})
export class CanchaDialogComponent implements OnInit {
  canchaForm: FormGroup;
  isEditMode: boolean;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<CanchaDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CanchaDialogData
  ) {
    this.isEditMode = data.mode === 'edit';

    this.canchaForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      tipo: ['', [Validators.maxLength(50)]],
      ubicacion: ['', [Validators.maxLength(200)]],
      descripcion: ['', [Validators.maxLength(500)]],
      capacidadJugadores: ['', [Validators.min(1), Validators.max(100)]],
      precioPorHora: ['', [Validators.required, Validators.min(0)]],
      disponible: [true],
      imagenUri: ['', [Validators.maxLength(500)]],
    });
  }

  ngOnInit(): void {
    if (this.isEditMode && this.data.cancha) {
      this.canchaForm.patchValue({
        nombre: this.data.cancha.nombre || '',
        tipo: this.data.cancha.tipo || '',
        ubicacion: this.data.cancha.ubicacion || '',
        descripcion: this.data.cancha.descripcion || '',
        capacidadJugadores: this.data.cancha.capacidadJugadores || '',
        precioPorHora: this.data.cancha.precioPorHora || '',
        disponible: this.data.cancha.disponible !== undefined ? this.data.cancha.disponible : true,
        imagenUri: this.data.cancha.imagenUri || ''
      });
    }
  }

  onSubmit(): void {
    if (this.canchaForm.valid) {
      const formValue = this.canchaForm.getRawValue();
      // Convertir campos numéricos
      if (formValue.capacidadJugadores) {
        formValue.capacidadJugadores = Number(formValue.capacidadJugadores);
      }
      if (formValue.precioPorHora) {
        formValue.precioPorHora = Number(formValue.precioPorHora);
      }
      this.dialogRef.close(formValue);
    } else {
      Object.keys(this.canchaForm.controls).forEach(key => {
        this.canchaForm.get(key)?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  hasError(field: string, error: string): boolean {
    const control = this.canchaForm.get(field);
    return !!(control && control.hasError(error) && control.touched);
  }

  getCharCount(field: string): number {
    return this.canchaForm.get(field)?.value?.length || 0;
  }
}

