import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ApiService } from '../services/api.service';
import { FiltrosRegistroInvima, RegistroInvima } from '../services/registro-invima';

type Criterio = 'cum' | 'producto';

// CUM: expediente con consecutivo opcional, p. ej. 208231 o 208231-2.
// Sin consecutivo se buscan todas las coincidencias del expediente.
const CUM = /^(\d+)(?:-(\d*))?$/;

@Component({
  selector: 'app-registros-invima',
  templateUrl: './registros-invima.component.html',
  styleUrl: '../validar-precio/validar-precio.component.scss',
})
export class RegistrosInvimaComponent {
  private readonly api = inject(ApiService);

  protected readonly criterio = signal<Criterio>('cum');
  protected readonly registros = signal<RegistroInvima[]>([]);
  protected readonly cargando = signal(false);
  protected readonly mensaje = signal('');

  protected cambiarCriterio(criterio: Criterio): void {
    this.criterio.set(criterio);
    this.registros.set([]);
    this.mensaje.set('');
  }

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
    if (this.cargando()) return;

    this.registros.set([]);
    const filtros = this.filtros(texto);
    if (!filtros) return;

    this.mensaje.set('');
    this.cargando.set(true);
    this.api.getRegistrosInvima(filtros).subscribe({
      next: (registros) => {
        this.cargando.set(false);
        this.registros.set(registros);
        if (!registros.length) this.mensaje.set(this.noEncontrado(texto));
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        this.mensaje.set(this.mensajeError(error, texto));
      },
    });
  }

  // Valida el texto y lo convierte en filtros; si no es válido deja el aviso y devuelve null
  private filtros(texto: string): FiltrosRegistroInvima | null {
    if (this.criterio() === 'producto') {
      if (texto) return { producto: texto };
      this.mensaje.set('Ingresa el nombre del producto.');
      return null;
    }
    if (!texto) {
      this.mensaje.set('Ingresa el CUM del medicamento.');
      return null;
    }
    const cum = CUM.exec(texto);
    if (!cum) {
      this.mensaje.set('El CUM debe ser el expediente, con o sin consecutivo, por ejemplo 208231 o 208231-2.');
      return null;
    }
    const [, expediente, consecutivocum] = cum;
    return consecutivocum ? { expediente, consecutivocum } : { expediente };
  }

  private mensajeError(error: HttpErrorResponse, texto: string): string {
    if (error.status === 404) return this.noEncontrado(texto);
    if (error.status === 400) return error.error?.detail ?? 'El texto ingresado no es válido.';
    if (error.status === 502) return 'El servicio de datos.gov.co no respondió. Intenta más tarde.';
    return 'No se pudo consultar el registro. Intenta de nuevo.';
  }

  private noEncontrado(texto: string): string {
    const criterio = this.criterio() === 'cum' ? 'CUM' : 'producto';
    return `No se encontró ningún registro INVIMA con el ${criterio} "${texto}".`;
  }
}
