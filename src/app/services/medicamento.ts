export interface Medicamento {
  codigo: string;
  nombre: string;
  principioActivo: string | null;
  presentacion: string | null;
  laboratorio: string | null;
  precio: number | null;
  precioComercial: number | null;
}
