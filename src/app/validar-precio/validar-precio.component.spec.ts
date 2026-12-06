import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ValidarPrecioComponent } from './validar-precio.component';

describe('ValidarPrecioComponent', () => {
  let fixture: ComponentFixture<ValidarPrecioComponent>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ValidarPrecioComponent);
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  function consultar(cum: string): void {
    element.querySelector<HTMLInputElement>('#busqueda')!.value = cum;
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
  }

  it('consulta el CUM ingresado y muestra el medicamento', async () => {
    consultar(' 19911481-1 ');
    http.expectOne('/api/medicamentos/cum/19911481-1').flush([
      {
        codigo: '19911481-1',
        nombre: 'KALETRA',
        principioActivo: 'Lopinavir + Ritonavir',
        presentacion: 'Líquido - oral x 1',
        laboratorio: null,
        precio: 56916,
        precioComercial: 56916,
      },
    ]);
    await fixture.whenStable();

    expect(element.querySelector('.result')?.textContent).toContain('KALETRA');
    expect(element.querySelector('.price')?.textContent).toContain('56.916');
  });

  it('avisa cuando el CUM no existe', async () => {
    consultar('0-0');
    http
      .expectOne('/api/medicamentos/cum/0-0')
      .flush(null, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();

    expect(element.querySelector('.message')?.textContent).toContain('No se encontró');
    expect(element.querySelector('button')?.disabled).toBe(false);
  });

  it('consulta por nombre cuando se elige esa opción', async () => {
    element.querySelector<HTMLInputElement>('input[value="nombre"]')!.click();
    await fixture.whenStable();
    consultar('ácido fólico');
    http
      .expectOne(`/api/medicamentos/nombre/${encodeURIComponent('ácido fólico')}`)
      .flush(null, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();

    expect(element.querySelector('.message')?.textContent).toContain(
      'con el nombre "ácido fólico"',
    );
  });

  it('muestra el motivo cuando el backend rechaza el texto', async () => {
    consultar('ab');
    http
      .expectOne('/api/medicamentos/cum/ab')
      .flush({ detail: 'CUM inválido' }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();

    expect(element.querySelector('.message')?.textContent).toContain('CUM inválido');
  });

  it('solo deja números y guion en el CUM, pero no limita el nombre', async () => {
    const input = element.querySelector<HTMLInputElement>('#busqueda')!;
    const escribir = (texto: string) => {
      input.value = texto;
      input.dispatchEvent(new Event('input'));
    };

    escribir('CUM 199a11481-1.');
    expect(input.value).toBe('19911481-1');

    element.querySelector<HTMLInputElement>('input[value="nombre"]')!.click();
    await fixture.whenStable();
    escribir('Kaletra 80mg');
    expect(input.value).toBe('Kaletra 80mg');
  });

  it('no hace la petición si el campo está vacío', async () => {
    consultar('  ');
    await fixture.whenStable();

    expect(element.querySelector('.message')?.textContent).toContain('Ingresa el CUM');
  });
});
