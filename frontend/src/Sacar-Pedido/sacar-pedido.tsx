import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { PlayCircle } from 'lucide-react';
import type { Orden } from '../Types/Orden';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);


const OrdenesPendientes: React.FC = () => {
  const [ordenes, setOrdenes] = useState<(Orden & { Reanudar?: boolean })[]>([]);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const navigate = useNavigate();

  const fetchOrdenes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('https://proyjohn.onrender.com/ordenes/pendientes', {
        headers: { Authorization: `Bearer ${token}` },
      });

    const ordenesConReanudar = response.data.map((orden: Orden & { Reanudar?: number }) => {
  const clave = `ordenEnProceso_${orden.Orden}`;
  const enProcesoLocal = localStorage.getItem(clave) === 'true';

  return {
    ...orden,
    Reanudar: enProcesoLocal,  // Solo depende del localStorage.
  };
});


      setOrdenes(ordenesConReanudar);
    } catch (error) {
      console.error('Error al obtener órdenes pendientes:', error);
    }
  };

  useEffect(() => {
    fetchOrdenes();
  }, []);



const handleComenzarOrden = async (ordenId: number) => {
  // 📍 Hora actual en Colombia
  const ahora = dayjs().utc().tz('America/Bogota');
  const fecha = ahora.format('YYYY-MM-DD'); // solo fecha
  const hora = ahora.format('YYYY-MM-DD HH:mm:ss.SSS'); // fecha y hora completas

  setLoadingId(ordenId);

  try {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username') || 'desconocido';

    // ✅ Marcar en localStorage que se comenzó
    localStorage.setItem(`ordenEnProceso_${ordenId}`, 'true');
    localStorage.setItem(`horaInicio_${ordenId}`, hora); // opcional, si querés mostrarla después

    // ✅ Actualizar estado en backend con hora colombiana
    const responseEstado = await axios.put(
      `https://proyjohn.onrender.com/ordenes/${ordenId}/estado`,
      {
        FechaInicioAlistamiento: fecha,
        FechaHoraInicioAlistamiento: hora,
        UsuarioInicio: username,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    // ✅ Obtener detalles de la orden
    const responseDetalles = await axios.get(
      `https://proyjohn.onrender.com/detalle-ordenes/${ordenId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const detalles = responseDetalles.data;

    // ✅ Ir a pantalla de detalle
    navigate(`/ordenes-detalle/${ordenId}`, {
      state: {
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
        Ordenes Pendientes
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
  <p className="text-xs uppercase text-gray-500 tracking-wide">Fecha y hora inicio</p>
  <p className="text-lg font-semibold text-gray-800">
    {orden.FechaInicioSacado
      ? dayjs(orden.FechaInicioSacado).tz('America/Bogota').format('YYYY-MM-DD HH:mm:ss')
      : 'Sin comenzar'}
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
                    {loadingId === orden.Orden
                      ? 'Procesando...'
                      : orden.Reanudar
                      ? 'Reanudar'
                      : 'Comenzar orden'}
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

export default OrdenesPendientes;
