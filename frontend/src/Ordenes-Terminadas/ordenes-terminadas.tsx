import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { useReactToPrint} from 'react-to-print';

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
  documentTitle: 'Title',
  contentRef: componenteRef,
});


  if (loading) {
    return <div className="p-10 text-center text-gray-600">Cargando orden...</div>;
  }

  if (detalles.length === 0) {
    return <div className="p-10 text-center text-red-600">Orden no encontrada</div>;
  }

  const resumen = detalles[0];

  const totalCantidad = detalles.reduce((acc, item) => acc + item.CantidadEmpacada, 0);

  // 🔽 Ordenar por número de caja
 const detallesOrdenados = [...detalles].sort((a, b) => a.Caja - b.Caja);


  return (
  <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white px-6 py-10 space-y-8">
    {/* Botón fuera del área de impresión */}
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

    {/* Todo el contenido imprimible */}
    <div ref={componenteRef} className="print-area">
      <h1 className="text-3xl font-bold text-center text-indigo-800 print:mt-20">
        Orden Terminada #{resumen.Orden}
      </h1>

      <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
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

        <div className="mt-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Detalles de la Orden:</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white text-sm text-gray-700 border border-gray-300">
              <thead className="bg-indigo-100 text-indigo-800">
                <tr>
                  <th className="p-2 text-left border-b">Caja</th>
                  <th className="p-2 text-left border-b">Referencia</th>
                  <th className="p-2 text-left border-b">Cantidad Empacada</th>
                </tr>
              </thead>
              <tbody>
  {detallesOrdenados.map((detalle, index) => (
    <tr key={`${detalle.Caja}-${detalle.Referencia}-${index}`} className="border-t">
      <td className="p-2">{detalle.Caja}</td>
      <td className="p-2">{detalle.Referencia}</td>
      <td className="p-2">{detalle.CantidadEmpacada}</td>
    </tr>
  ))}
</tbody>

            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
);

};

export default OrdenesTerminadasVista;
