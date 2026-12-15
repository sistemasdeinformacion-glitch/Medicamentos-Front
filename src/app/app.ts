import { Component, signal } from '@angular/core';
import { MenuComponent, type MenuSection } from './menu/menu.component';
import { RegistrosInvimaComponent } from './registros-invima/registros-invima.component';
import { ValidarPrecioComponent } from './validar-precio/validar-precio.component';

@Component({
  imports: [MenuComponent, RegistrosInvimaComponent, ValidarPrecioComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly activeSection = signal<MenuSection>('Validar precio');

  protected selectSection(section: MenuSection): void {
    this.activeSection.set(section);
  }
}
