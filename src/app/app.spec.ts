import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the menu and the selected section', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('nav[aria-label="Menú principal"]')).toBeTruthy();
    expect(compiled.querySelector('h1')?.textContent).toContain('Validar precio');
  });

  it('should show "Validar precio" (active) and "Registros INVIMA" in the menu', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const options = (fixture.nativeElement as HTMLElement).querySelectorAll('app-menu button');

    expect(options.length).toBe(2);
    expect(options[0].textContent).toContain('Validar precio');
    expect(options[0].getAttribute('aria-current')).toBe('page');
    expect(options[1].textContent).toContain('Registros INVIMA');
  });

  it('should show the INVIMA search when that section is selected', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelectorAll<HTMLButtonElement>('app-menu button')[1].click();
    await fixture.whenStable();

    expect(element.querySelector('app-registros-invima')).not.toBeNull();
    expect(element.querySelector('app-validar-precio')).toBeNull();
  });
});
