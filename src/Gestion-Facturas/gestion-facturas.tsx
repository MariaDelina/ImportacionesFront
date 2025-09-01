import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { useReactToPrint} from 'react-to-print';

interface DetalleOrden {
  OrdenOriginal: number;
  Referencia: string;
  CantidadEmpacada: number;
  Cantidad: number;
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

const OrdenesTerminadasFacturas: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [detalles, setDetalles] = useState<DetalleOrden[]>([]);
  const [loading, setLoading] = useState(true);
  const componenteRef = useRef<HTMLDivElement>(null);
  const [modalAbierto, setModalAbierto] = useState(false);



  const fetchOrdenes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get<DetalleOrden[]>(' https://proyjohn.onrender.com/ordenes-terminadas', {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log(response.data)
      const ordenId = parseInt(id ?? '', 10);
      const detallesFiltrados = response.data
  .filter((item) => item.Orden === ordenId)
  .map((item) => ({
    ...item,
    Cantidad: Number(item.Cantidad), 
  }));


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

// Ordenar por número de orden original
// Ordenar por número de OrdenOriginal
const detallesOrdenados = [...detalles].sort((a, b) => {
  return Number(a.OrdenOriginal) - Number(b.OrdenOriginal);
});


const finalizarRevision = async () => {
  try {
    const token = localStorage.getItem('token');
    await axios.put(
      ` https://proyjohn.onrender.com/ordenes/${id}/finalizar-revision`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    alert('Orden marcada como terminada ✅');
  } catch (error) {
    console.error('Error al finalizar revisión:', error);
    alert('Hubo un error al finalizar la revisión ❌');
  }
};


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
    <th className="p-2 text-left border-b">N°</th>
    <th className="p-2 text-left border-b">Referencia</th>
    <th className="p-2 text-left border-b hidden">Orden Original</th>
    <th className="p-2 text-left border-b">Cantidad</th>
    <th className="p-2 text-left border-b">Cantidad Empacada</th>
  </tr>
</thead>

    {detallesOrdenados.map((detalle, index) => (
  <tr key={`${detalle.Referencia}-${index}`} className="border-t">
    <td className="p-2">{index + 1}</td>
    <td className="p-2">{detalle.Referencia}</td>
    <td className="p-2 hidden">{detalle.OrdenOriginal}</td>
    <td className="p-2">{Number(detalle.Cantidad)}</td>
    <td className="p-2">{detalle.CantidadEmpacada}</td>
  </tr>
))}

  </table>
</div>

        </div>
      </div>
    </div>
    <div className="flex justify-center mt-6 print:hidden">
<div className="mt-8 text-center print:hidden">
  <div className="mt-8 text-center print:hidden">
  <button
    onClick={() => setModalAbierto(true)}
    className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded shadow"
  >
    Terminar Revisión
  </button>
</div>

</div>

</div>
{modalAbierto && (
  <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center print:hidden">
    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md text-center">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        ¿Confirmar finalizado de la revisión?
      </h2>
      <div className="flex justify-center gap-4">
        <button
          onClick={() => {
            finalizarRevision();
            setModalAbierto(false);
          }}
          className="bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded"
        >
          Sí, confirmar
        </button>
        <button
          onClick={() => setModalAbierto(false)}
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold px-4 py-2 rounded"
        >
          Cancelar
        </button>
      </div>
    </div>
  </div>
)}

  </div>
);

};

export default OrdenesTerminadasFacturas;
