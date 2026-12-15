// Registro sanitario tal como lo devuelve GET /api/registros-invima (claves de datos.gov.co)
export interface RegistroInvima {
  expediente: string | null;
  producto: string | null;
  titular: string | null;
  registrosanitario: string | null;
  fechaexpedicion: string | null;
  fechavencimiento: string | null;
  estadoregistro: string | null;
  expedientecum: string | null;
  consecutivocum: string | null;
  cantidadcum: string | null;
  descripcioncomercial: string | null;
  estadocum: string | null;
  fechaactivo: string | null;
  muestramedica: string | null;
  unidad: string | null;
  atc: string | null;
  descripcionatc: string | null;
  viaadministracion: string | null;
  concentracion: string | null;
  principioactivo: string | null;
  unidadmedida: string | null;
  cantidad: string | null;
  unidadreferencia: string | null;
  formafarmaceutica: string | null;
  nombrerol: string | null;
  tiporol: string | null;
  modalidad: string | null;
}

// Columnas por las que el backend permite filtrar (coincidencia parcial, sin mayúsculas)
export type FiltrosRegistroInvima = Partial<Record<keyof RegistroInvima, string>>;
