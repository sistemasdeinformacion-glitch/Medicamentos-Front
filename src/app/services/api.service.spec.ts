import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiService } from './api.service';

describe('ApiService', () => {
  let api: ApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envía los parámetros de consulta en GET', () => {
    let result: unknown;
    api.get('/prueba', { page: 1 }).subscribe((r) => (result = r));
    const req = http.expectOne('/api/prueba?page=1');
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });
    expect(result).toEqual({ ok: true });
  });

  it('envía el cuerpo en POST', () => {
    api.post('/prueba', { a: 1 }).subscribe();
    const req = http.expectOne('/api/prueba');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ a: 1 });
    req.flush({});
  });
});
