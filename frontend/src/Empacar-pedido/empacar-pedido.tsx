import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { PlayCircle } from 'lucide-react';
import type { Orden } from '../Types/Orden';

const OrdenesEmpacadas: React.FC = () => {
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const navigate = useNavigate();

  const fetchOrdenes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('https://proyjohn.onrender.com/ordenes/listoparaempacar', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrdenes(response.data);
    } catch (error) {
      console.error('Error al obtener órdenes pendientes:', error);
    }
  };

  useEffect(() => {
    fetchOrdenes();
  }, []);

  const handleComenzarOrden = async (ordenId: number) => {
    setLoadingId(ordenId);
    try {
      const token = localStorage.getItem('token');

      const responseEstado = await axios.put(
        `https://proyjohn.onrender.com/ordenes/${ordenId}/estado-empaque`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const responseDetalles = await axios.get(
        `https://proyjohn.onrender.com/detalle-ordenes/${ordenId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const detalles = responseDetalles.data;

      navigate(`/ordenes-detalle-empaque/${ordenId}`, {
  state: {
    modo: 'empacar',
    orden: responseEstado.data.orden ?? { Orden: ordenId },
    detalles,
  },
});

    } catch (error) {
      console.error('Error al comenzar la orden:', error);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-white px-4 py-10 sm:px-6 md:px-12 lg:px-24">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#1e3a8a] mb-10 text-center">

        Ordenes Listas para Empacar
      </h1>

      <div className="space-y-8">
        {ordenes.map((orden) => (
          <Card
            key={orden.Orden}
            className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow"
          >
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center w-full">
                <div className="space-y-1">
                  <p className="text-xs uppercase text-gray-500 tracking-wide">Orden</p>
                  <p className="text-lg font-semibold text-gray-800">#{orden.Orden}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs uppercase text-gray-500 tracking-wide">Fecha de creación</p>
                  <p className="text-lg font-semibold text-gray-800">
                   {new Date(orden.FechaCreacion).toLocaleDateString('es-CO', {
  timeZone: 'America/Bogota',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})}

                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs uppercase text-gray-500 tracking-wide">Cliente</p>
                  <p className="text-lg font-semibold text-gray-800">{orden.Cliente}</p>
                </div>

                <div className="flex justify-start md:justify-end">
                  <Button
                    variant="default"
                    className="flex items-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700 px-4 py-2 rounded-lg shadow transition"
                    onClick={() => handleComenzarOrden(orden.Orden)}
                    disabled={loadingId === orden.Orden}
                  >
                    <PlayCircle size={18} />
                    {loadingId === orden.Orden ? 'Procesando...' : 'Comenzar orden'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default OrdenesEmpacadas;
