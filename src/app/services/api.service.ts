import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Medicamento } from './medicamento';
import { FiltrosRegistroInvima, RegistroInvima } from './registro-invima';

type QueryParams = Record<string, string | number | boolean>;

// URL base del backend
const API_URL = '/api';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  getMedicamentosPorCum(cum: string): Observable<Medicamento[]> {
    return this.get<Medicamento[]>(`/medicamentos/cum/${encodeURIComponent(cum)}`);
  }

  // Busca por nombre o principio activo
  getMedicamentosPorNombre(nombre: string): Observable<Medicamento[]> {
    return this.get<Medicamento[]>(`/medicamentos/nombre/${encodeURIComponent(nombre)}`);
  }

  // Ej: { producto: 'CEFTRIAXONA 1G INYECTABLE' } o { expediente: '208231', consecutivocum: '2' }
  getRegistrosInvima(filtros: FiltrosRegistroInvima): Observable<RegistroInvima[]> {
    const query: QueryParams = {};
    for (const [campo, valor] of Object.entries(filtros)) {
      const texto = valor?.trim();
      if (texto) query[campo] = texto;
    }
    return this.get<RegistroInvima[]>('/registros-invima', query);
  }

  get<T>(path: string, query: QueryParams = {}): Observable<T> {
    return this.http.get<T>(`${API_URL}${path}`, {
      params: new HttpParams({ fromObject: query }),
    });
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(`${API_URL}${path}`, body);
  }

  put<T>(path: string, body: unknown): Observable<T> {
    return this.http.put<T>(`${API_URL}${path}`, body);
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(`${API_URL}${path}`);
  }
}
