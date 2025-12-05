import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-principal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './principal.component.html',
  styleUrl: './principal.component.scss',
})
export class PrincipalComponent {
  // Array de imágenes
  images = [
    './assets/images/img-01.jpg',
    './assets/images/imagen-02.jpg',
    './assets/images/imagen-03.jpg',
  ];

  // Imagen actual
  currentImageIndex = 0;

  // Títulos o descripciones para cada imagen (opcional)
  imageTitles = ['Imagen 1 iglesia', 'Imagen 2 iglesia', 'Imagen 3 iglesia'];

  // Obtener la imagen actual
  get currentImage() {
    return this.images[this.currentImageIndex];
  }

  // Obtener el título actual (opcional)
  get currentTitle() {
    return this.imageTitles[this.currentImageIndex];
  }

  // Navegar a la imagen anterior
  prevImage() {
    if (this.currentImageIndex === 0) {
      this.currentImageIndex = this.images.length - 1; // Ir a la última
    } else {
      this.currentImageIndex--;
    }
  }

  // Navegar a la imagen siguiente
  nextImage() {
    if (this.currentImageIndex === this.images.length - 1) {
      this.currentImageIndex = 0; // Volver a la primera
    } else {
      this.currentImageIndex++;
    }
  }

  // Ir a una imagen específica (para indicadores)
  goToImage(index: number) {
    this.currentImageIndex = index;
  }
}
