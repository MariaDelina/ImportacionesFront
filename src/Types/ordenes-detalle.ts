export interface DetalleOrden {
  Caja: number;
  DetalleID: number;
  OrdenID: number;
  ProductoID: number;
  Cantidad: number;
  CantidadReal: number;
  ValorUnitario: number;
  Ubicacion: string;
  DetalleAdicional: string | null;
  Secuencia: number;
  Referencia: string;   // viene de producto
  Descripcion: string;     // viene de producto
  CantidadEmpacada: number;
}

