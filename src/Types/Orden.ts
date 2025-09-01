export interface Orden {
  FechaInicioEmpaque: any;
  FechaFinEmpaque: any;
  FechaInicioAlistamiento: any;
  OperarioID: number;
  Orden: number;
  FechaCreacion: string;
  Cliente: string;
  Estado: string;
  FechaInicioSacado?: string;
}