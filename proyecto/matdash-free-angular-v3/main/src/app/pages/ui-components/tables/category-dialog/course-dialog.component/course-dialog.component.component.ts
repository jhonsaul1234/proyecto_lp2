import {Component, Inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MAT_DIALOG_DATA, MatDialogActions, MatDialogContent, MatDialogRef} from '@angular/material/dialog';
import {MatError, MatFormField, MatHint, MatLabel} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatIcon} from '@angular/material/icon';
import {Cancha} from "../../../../../models/cancha.model";
import {NgIf} from "@angular/common";

export interface DialogData {
  course: Cancha | null;
  mode: 'create' | 'edit';
}

@Component({
  selector: 'app-course-dialog.component',
  imports: [
    MatIcon,
    MatDialogContent,
    MatFormField,
    MatLabel,
    MatError,
    MatHint,
    MatDialogActions,
    MatInput,
    ReactiveFormsModule,
    NgIf
  ],
  templateUrl: './course-dialog.component.component.html',
  styles: [`
    .category-form {
      mat-form-field {
        margin-bottom: 16px;
      }
    }
  `]

})
export class CourseDialogComponentComponent implements OnInit {
  courseForm: FormGroup;
  isEditMode: boolean;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<CourseDialogComponentComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    this.isEditMode = data.mode === 'edit';

    this.courseForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      tipo: ['', [Validators.maxLength(50)]],
      ubicacion: ['', [Validators.maxLength(200)]],
      descripcion: ['', [Validators.maxLength(500)]],
      capacidadJugadores: ['', []],
      precioPorHora: ['', []],
      disponible: [true, []],
      imagenUri: ['', []],
    });
  }

  ngOnInit(): void {

    if (this.isEditMode) {
      console.log(this.data);


      this.courseForm.patchValue({
        nombre: this.data.course!.nombre,
        tipo: this.data.course!.tipo,
        ubicacion: this.data.course!.ubicacion,
        descripcion: this.data.course!.descripcion,
        capacidadJugadores: this.data.course!.capacidadJugadores,
        precioPorHora: this.data.course!.precioPorHora,
        disponible: this.data.course!.disponible,
        imagenUri: this.data.course!.imagenUri
      })
    }
  }

  onSubmit(): void {
    if (this.courseForm.valid) {
      console.log(this.courseForm.value);
      const formValue = this.courseForm.getRawValue(); // Para obtener campos disabled
      this.dialogRef.close(formValue);
    } else {
      Object.keys(this.courseForm.controls).forEach(key => {
        this.courseForm.get(key)?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  hasError(field: string, error: string): boolean {
    const control = this.courseForm.get(field);
    return !!(control && control.hasError(error) && control.touched);
  }

  getCharCount(field: string): number {
    return this.courseForm.get(field)?.value?.length || 0;
  }
}
