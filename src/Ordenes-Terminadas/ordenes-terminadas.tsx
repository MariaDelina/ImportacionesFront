import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';

interface DetalleOrden {
  Caja: number;
  Referencia: string;
  CantidadEmpacada: number;
  Cantidad: number[];
  Orden: number;
  FechaCreacion: string;
  Vendedor: string;
  Cliente: string;
  Ciudad: string;
  Departamento: string;
  Direccion: string;
  Observaciones: string | null;
  ObservacionesSacador: string | null;
  ObservacionesEmpacador: string | null;
  Sacador: string;
  Empacador: string;
  Cedula: string;
}

const FILAS_POR_COLUMNA = 26;

const OrdenesTerminadasVista: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [detalles, setDetalles] = useState<DetalleOrden[]>([]);
  const [loading, setLoading] = useState(true);
  const componenteRef = useRef<HTMLDivElement>(null);

  const fetchOrdenes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get<DetalleOrden[]>('https://proyjohn.onrender.com/ordenes-terminadas', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const ordenId = parseInt(id ?? '', 10);
      const detallesFiltrados = response.data.filter((item) => item.Orden === ordenId);
      setDetalles(detallesFiltrados);
    } catch (error) {
      console.error('Error al traer órdenes terminadas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdenes();
  }, [id]);

  const handlePrint = useReactToPrint({
    documentTitle: 'Orden Terminada',
    contentRef: componenteRef,
  });

  if (loading) return <div className="p-10 text-center text-gray-600">Cargando orden...</div>;
  if (detalles.length === 0) return <div className="p-10 text-center text-red-600">Orden no encontrada</div>;

  const resumen = detalles[0];
  const totalCantidad = detalles.reduce((acc, item) => acc + item.CantidadEmpacada, 0);
  const detallesOrdenados = [...detalles].sort((a, b) => a.Caja - b.Caja);

  // Dividir en páginas → cada página tiene 2 columnas
  const paginas: DetalleOrden[][][] = [];
  for (let i = 0; i < detallesOrdenados.length; i += FILAS_POR_COLUMNA * 2) {
    const bloque = detallesOrdenados.slice(i, i + FILAS_POR_COLUMNA * 2);
    const col1 = bloque.slice(0, FILAS_POR_COLUMNA);
    const col2 = bloque.slice(FILAS_POR_COLUMNA, FILAS_POR_COLUMNA * 2);
    paginas.push([col1, col2]);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white px-6 py-10 space-y-8">
      <div className="flex justify-end print:hidden">
        <button
          onClick={handlePrint}
          disabled={loading || detalles.length === 0}
          className={`mb-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded shadow
          ${loading || detalles.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          Imprimir PDF
        </button>
      </div>

      <div ref={componenteRef} className="print-area">
        <h1 className="text-4xl font-bold text-center text-indigo-800 print:mt-20">
          Orden Terminada #{resumen.Orden}
        </h1>

        <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6 space-y-4">
          {/* PARTE ESTÁTICA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-lg text-gray-700 static-info">
            <div><span className="font-semibold text-indigo-700">Fecha de Creación:</span> {new Date(resumen.FechaCreacion).toLocaleDateString()}</div>
            <div><span className="font-semibold text-indigo-700">Vendedor:</span> {resumen.Vendedor}</div>
            <div><span className="font-semibold text-indigo-700">Cliente:</span> {resumen.Cliente}</div>
            <div><span className="font-semibold text-indigo-700">Ciudad:</span> {resumen.Ciudad}</div>
            <div><span className="font-semibold text-indigo-700">Departamento:</span> {resumen.Departamento}</div>
            <div><span className="font-semibold text-indigo-700">Dirección:</span> {resumen.Direccion}</div>
            <div><span className="font-semibold text-indigo-700">Observación Cliente:</span> {resumen.Observaciones || '—'}</div>
            <div><span className="font-semibold text-indigo-700">Observación Sacador:</span> {resumen.ObservacionesSacador || '—'}</div>
            <div><span className="font-semibold text-indigo-700">Observación Empacador:</span> {resumen.ObservacionesEmpacador || '—'}</div>
            <div><span className="font-semibold text-indigo-700">Sacador:</span> {resumen.Sacador}</div>
            <div><span className="font-semibold text-indigo-700">Empacador:</span> {resumen.Empacador}</div>
            <div><span className="font-semibold text-indigo-700">Cédula:</span> {resumen.Cedula}</div>
            <div><span className="font-semibold text-indigo-700">Total Cantidades Empacadas:</span> {totalCantidad}</div>
          </div>

          {/* PARTE DINÁMICA */}
          <div className="mt-6 space-y-6 dynamic-tables">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Detalles de la Orden:</h2>
            {paginas.map((pagina, pageIndex) => (
              <div key={pageIndex} className="columnas-wrapper print:break-after-page">
                {pagina.map((columna, colIndex) => (
                  <div key={colIndex}>
                    {columna.length > 0 && (
                      <table className="bg-white text-base text-gray-700 border border-gray-300 min-w-[320px]">
                        <thead className="bg-indigo-100 text-indigo-800">
                          <tr>
                            <th className="p-2 text-left border-b w-20">Caja</th>
                            <th className="p-2 text-left border-b w-60">Referencia</th>
                            <th className="p-2 text-left border-b w-24">Cant.</th>
                          </tr>
                        </thead>
                        <tbody>
                          {columna.map((detalle, index) => (
                            <tr key={`${detalle.Caja}-${detalle.Referencia}-${index}`} className="border-t">
                              <td className="p-2">{detalle.Caja}</td>
                              <td className="p-2">{detalle.Referencia}</td>
                              <td className="p-2">{detalle.CantidadEmpacada}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>
{`
  /* ESTILOS PARA PANTALLA */
  .columnas-wrapper {
    display: flex;
    justify-content: space-between;
    width: 100%;
    gap: 1rem; /* espacio entre columnas */
  }
  .columnas-wrapper > div {
    width: 48%; /* cada columna ocupa menos de la mitad */
  }
  .columnas-wrapper table td,
  .columnas-wrapper table th {
    padding: 0.2rem 0.3rem; /* menos espacio interno */
  }

  /* ESTILOS PARA IMPRESIÓN */
  @media print {
    @page {
      size: Letter portrait;
      margin: 0.5in; 
    }
    body {
      font-size: 14pt;
    }
    table {
      font-size: 11pt;
      border-collapse: collapse;
    }
    table, tr, td, th { page-break-inside: avoid; }

    .static-info {
      display: grid;
      grid-template-columns: 1fr 1fr !important;
      column-gap: 0.5rem;
    }

    .dynamic-tables {
      padding-left: 0.2rem;
      padding-right: 0.2rem;
    }
    .dynamic-tables table {
      page-break-inside: auto;
      padding: 0.1rem;
    }

    /* columnas lado a lado también en impresión */
    .columnas-wrapper {
      display: flex !important;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .columnas-wrapper > div {
      width: 48%;
    }
  }
`}
</style>


    </div>
  );
};

export default OrdenesTerminadasVista;
