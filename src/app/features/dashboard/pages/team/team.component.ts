import { Component } from '@angular/core';
import { Team } from '../../../../models/team.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './team.component.html',
  styleUrl: './team.component.scss',
})
export class TeamComponent {
  // CORREGIDO: Cambiar Teams por teamMembers para coincidir con el template
  // En team.component.ts - Actualiza las URLs
  teamMembers: Team[] = [
    {
      id: 1,
      name: 'Leonardo Salhuana',
      position: 'Coordinador General',
      email: 'arthur@example.com',
      avatar:
        './assets/images/img-perfil-3.png',
      socialLinks: {
        facebook: 'https://facebook.com/arthurmelo',
        instagram: 'https://instagram.com/leonardosalhuana',
        tiktok: 'https://tiktok.com/@leonardosalhuana',
      },
    },
    {
      id: 2,
      name: 'Maryan Verano',
      position: 'Coordinador General',
      email: 'amelia@example.com',
      avatar:
        './assets/images/img-perfil-4.png',
      socialLinks: {
        facebook: 'https://facebook.com/oliviawathan',
        instagram: 'https://instagram.com/maryanverano',
        tiktok: 'https://tiktok.com/@maryanverano',
      },
    },
    {
      id: 3,
      name: 'Peifer Herrera',
      position: 'Coordinador General',
      email: 'olivia@example.com',
      avatar:
        './assets/images/img-perfil-2.png',
      socialLinks: {
        facebook: 'https://facebook.com/oliviawathan',
        instagram: 'https://instagram.com/peiferherrera',
        tiktok: 'https://tiktok.com/@peiferherrera',
      },
    },
    {
      id: 4,
      name: 'Abigail Cartagena',
      position: 'Coordinador General',
      email: 'john@example.com',
      avatar:
        './assets/images/img-perfil-1.png',
      socialLinks: {
        facebook: 'https://facebook.com/abigailcartagena',
        instagram: 'https://instagram.com/abigailcartagena',
        tiktok: 'https://tiktok.com/@abigailcartagena',
      },
    },
  ];

  // Método para manejar el clic en un miembro del equipo
  onMemberClick(member: Team): void {
    console.log('Miembro seleccionado:', member);
    // Aquí puedes agregar lógica adicional, como navegar a un perfil detallado
  }

  // Método para manejar clics en enlaces sociales
  onSocialLinkClick(platform: string, url: string, event: Event): void {
    event.stopPropagation();
    console.log(`Red social ${platform}:`, url);

    // Prevenir navegación si es un placeholder
    if (url === '#') {
      // Aquí puedes mostrar un modal o hacer otra acción
      alert(`Red social ${platform} de este miembro`);
      return;
    }
    window.open(url, '_blank');
  }
}
