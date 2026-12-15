import { Component, output, signal } from '@angular/core';

export type MenuSection = 'Validar precio' | 'Registros INVIMA';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss',
})
export class MenuComponent {
  protected readonly sectionSelected = output<MenuSection>();
  protected readonly activeSection = signal<MenuSection>('Validar precio');

  protected readonly items: MenuSection[] = ['Validar precio', 'Registros INVIMA'];

  protected selectSection(section: MenuSection): void {
    this.activeSection.set(section);
    this.sectionSelected.emit(section);
  }
}
