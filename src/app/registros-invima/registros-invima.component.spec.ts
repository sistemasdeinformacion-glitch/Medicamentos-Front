import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegistrosInvimaComponent } from './registros-invima.component';

describe('RegistrosInvimaComponent', () => {
  let fixture: ComponentFixture<RegistrosInvimaComponent>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(RegistrosInvimaComponent);
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  function consultar(texto: string): void {
    element.querySelector<HTMLInputElement>('#busqueda-invima')!.value = texto;
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
  }

  it('consulta por expediente y consecutivo a partir del CUM', async () => {
    consultar(' 208231-2 ');
    http
      .expectOne('/api/registros-invima?expediente=208231&consecutivocum=2')
      .flush([
        {
          expediente: '208231',
          producto: 'CEFTRIAXONA 1G INYECTABLE',
          registrosanitario: 'INVIMA 2020M-010037-R2',
          expedientecum: '208231',
          consecutivocum: '2',
          viaadministracion: 'INTRAVENOSA',
        },
      ]);
    await fixture.whenStable();

    const texto = element.querySelector('.result')?.textContent;
    expect(texto).toContain('CEFTRIAXONA 1G INYECTABLE');
    expect(texto).toContain('INVIMA 2020M-010037-R2');
    expect(texto).toContain('208231-2');
  });

  it('consulta por producto cuando se elige esa opción', async () => {
    element.querySelector<HTMLInputElement>('input[value="producto"]')!.click();
    await fixture.whenStable();
    consultar('CEFTRIAXONA 1G INYECTABLE');
    http
      .expectOne('/api/registros-invima?producto=CEFTRIAXONA%201G%20INYECTABLE')
      .flush([]);
    await fixture.whenStable();

    expect(element.querySelector('.message')?.textContent).toContain('No se encontró');
  });

  it('consulta solo por expediente cuando el CUM no trae consecutivo', async () => {
    consultar('208231');
    http
      .expectOne('/api/registros-invima?expediente=208231')
      .flush([
        { expediente: '208231', expedientecum: '208231', consecutivocum: '1' },
        { expediente: '208231', expedientecum: '208231', consecutivocum: '2' },
      ]);
    await fixture.whenStable();

    expect(element.querySelectorAll('.result').length).toBe(2);
  });

  it('ignora el guion final sin consecutivo', async () => {
    consultar('208231-');
    http.expectOne('/api/registros-invima?expediente=208231').flush([]);
    await fixture.whenStable();

    expect(element.querySelector('.message')?.textContent).toContain('No se encontró');
  });

  it('no consulta si el CUM tiene un formato inválido', async () => {
    consultar('208-231-2');
    await fixture.whenStable();

    expect(element.querySelector('.message')?.textContent).toContain('con o sin consecutivo');
  });

  it('avisa cuando datos.gov.co falla', async () => {
    consultar('208231-2');
    http
      .expectOne('/api/registros-invima?expediente=208231&consecutivocum=2')
      .flush(null, { status: 502, statusText: 'Bad Gateway' });
    await fixture.whenStable();

    expect(element.querySelector('.message')?.textContent).toContain('datos.gov.co');
  });
});
