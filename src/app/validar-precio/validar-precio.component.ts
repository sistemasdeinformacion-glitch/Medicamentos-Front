import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ApiService } from '../services/api.service';
import { Medicamento } from '../services/medicamento';

const PESOS = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

type Criterio = 'cum' | 'nombre';

@Component({
  selector: 'app-validar-precio',
  templateUrl: './validar-precio.component.html',
  styleUrl: './validar-precio.component.scss',
})
export class ValidarPrecioComponent {
  private readonly api = inject(ApiService);

  protected readonly criterio = signal<Criterio>('cum');
  protected readonly medicamentos = signal<Medicamento[]>([]);
  protected readonly cargando = signal(false);
  protected readonly mensaje = signal('');

  protected cambiarCriterio(criterio: Criterio): void {
    this.criterio.set(criterio);
    this.medicamentos.set([]);
    this.mensaje.set('');
  }

  // El CUM solo admite números y guion; también limpia el texto pegado
  protected filtrarCum(input: HTMLInputElement): void {
    if (this.criterio() !== 'cum') return;
    const limpio = input.value.replace(/[^\d-]/g, '');
    if (limpio === input.value) return;

    const cursor = input.value
      .slice(0, input.selectionStart ?? undefined)
      .replace(/[^\d-]/g, '').length;
    input.value = limpio;
    input.setSelectionRange(cursor, cursor);
  }

  protected consultar(event: Event, valor: string): void {
    event.preventDefault();
    const texto = valor.trim();
    const porCum = this.criterio() === 'cum';
    if (this.cargando()) return;

    this.medicamentos.set([]);
    if (!texto) {
      this.mensaje.set(`Ingresa el ${porCum ? 'CUM' : 'nombre'} del medicamento.`);
      return;
    }

    this.mensaje.set('');
    this.cargando.set(true);
    const consulta = porCum
      ? this.api.getMedicamentosPorCum(texto)
      : this.api.getMedicamentosPorNombre(texto);
    consulta.subscribe({
      next: (medicamentos) => {
        this.cargando.set(false);
        this.medicamentos.set(medicamentos);
        if (!medicamentos.length) this.mensaje.set(this.noEncontrado(texto));
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        this.mensaje.set(this.mensajeError(error, texto));
      },
    });
  }

  protected formatoPrecio(precio: number | null): string {
    return precio === null ? 'Sin precio' : PESOS.format(precio);
  }

  private mensajeError(error: HttpErrorResponse, texto: string): string {
    if (error.status === 404) return this.noEncontrado(texto);
    // El backend explica en "detail" por qué rechazó el texto
    if (error.status === 400) return error.error?.detail ?? 'El texto ingresado no es válido.';
    return 'No se pudo consultar el medicamento. Intenta de nuevo.';
  }

  private noEncontrado(texto: string): string {
    const criterio = this.criterio() === 'cum' ? 'CUM' : 'nombre';
    return `No se encontró ningún medicamento con el ${criterio} "${texto}".`;
  }
}
