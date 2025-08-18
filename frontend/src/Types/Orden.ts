export interface Orden {
  OperarioID: number;
  Orden: number;
  FechaCreacion: string;
  Cliente: string;
  Estado: string;
  FechaInicioSacado?: string;
}