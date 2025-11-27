import {CommonModule} from '@angular/common';
import {Component, OnInit} from '@angular/core';
import {MatCardModule} from '@angular/material/card';
import {MatTableModule} from '@angular/material/table';
import {MaterialModule} from 'src/app/material.module';
import {MatIconModule} from '@angular/material/icon';
import {MatMenuModule} from '@angular/material/menu';
import {MatButtonModule} from '@angular/material/button';
import {CanchaService} from "../../../providers/services/course/cancha.service";
import {Cancha} from "../../../models/cancha.model";
import {MatDialog} from '@angular/material/dialog';
import {
  CourseDialogComponentComponent
} from "./category-dialog/course-dialog.component/course-dialog.component.component";

// table 1
export interface productsData {
  id: number;
  imagePath: string;
  uname: string;
  budget: number;
  priority: string;
}

const PRODUCT_DATA: productsData[] = [
  {
    id: 1,
    imagePath: 'assets/images/products/product-1.png',
    uname: 'iPhone 13 pro max-Pacific Blue-128GB storage',
    budget: 180,
    priority: 'confirmed',
  },
  {
    id: 2,
    imagePath: 'assets/images/products/product-2.png',
    uname: 'Apple MacBook Pro 13 inch-M1-8/256GB-space',
    budget: 90,
    priority: 'cancelled',
  },
  {
    id: 3,
    imagePath: 'assets/images/products/product-3.png',
    uname: 'PlayStation 5 DualSense Wireless Controller',
    budget: 120,
    priority: 'rejected',
  },
  {
    id: 4,
    imagePath: 'assets/images/products/product-4.png',
    uname: 'Amazon Basics Mesh, Mid-Back, Swivel Office',
    budget: 160,
    priority: 'confirmed',
  },
];

@Component({
  selector: 'app-tables',
  imports: [
    MatTableModule,
    CommonModule,
    MatCardModule,
    MaterialModule,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
  ],
  templateUrl: './tables.component.html',
})
export class AppTablesComponent implements OnInit {
  // table 1
  displayedColumns: string[] = ['nombre', 'tipo', 'ubicacion', 'precioPorHora', 'disponible', 'acciones'];
  dataSource1 = PRODUCT_DATA;
  public canchas: Cancha[] = [];
  // Estado de carga
  isLoading: boolean = false;

  constructor(private canchaService: CanchaService, private dialog: MatDialog,) {
  }

  public ngOnInit(): void {
    this.getCanchas();
  }

  public getCanchas() {
    this.isLoading = true;
    this.canchaService.getAll$().subscribe(response => {
      this.canchas = response;
      this.isLoading = false;
    }, error => {
      console.log(error);
      this.isLoading = false;
    });
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(CourseDialogComponentComponent, {
      width: '600px',
      disableClose: true,
      data: {course: null, mode: 'create'}
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log("result", result);
        this.createCancha(result);
      }
    });


  }

  private createCancha(cancha: Cancha): void {
    this.canchaService.add$(cancha).subscribe(response => {
      if (response) {
        this.getCanchas();
      }
    })
  }

  public deleteCancha(cancha: Cancha): void {
    this.canchaService.delete$(cancha.id).subscribe(response => {
      if (response) {
        this.getCanchas();
      }
    });
  }

  openEditDialog(cancha: Cancha) {
    const dialogRef = this.dialog.open(CourseDialogComponentComponent, {
      width: '600px',
      disableClose: true,
      data: {course: cancha, mode: 'edit'}
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log("result", result);
        this.editCancha(cancha.id, result);
      }
    });
  }

  private editCancha(id: number | undefined, result: Cancha) {
    this.canchaService.update$(id, result).subscribe(response => {
      if (response) {
        this.getCanchas();
      }
    })

  }
}
