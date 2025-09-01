import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Search } from 'lucide-react';
import type { Orden } from '../Types/Orden';

const OrdenesFacturacion: React.FC = () => {
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const navigate = useNavigate();

  // Evita que se llame dos veces el fetch en modo estricto
  const fetched = useRef(false);

  const fetchOrdenes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(' https://proyjohn.onrender.com/ordenes-terminadas', {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Filtrar órdenes duplicadas por campo Orden
      const data = response.data as Orden[];

// Filtrar duplicados por número de orden
const unicas = Array.from(new Map(data.map((o) => [o.Orden, o])).values());

setOrdenes(unicas);
      console.log('Órdenes únicas:', unicas);
    } catch (error) {
      console.error('Error al obtener órdenes terminadas:', error);
    }
  };

  useEffect(() => {
    if (!fetched.current) {
      fetchOrdenes();
      fetched.current = true;
    }
  }, []);

  const handleRevisarOrden = (orden: number) => {
    setLoadingId(orden);
    navigate(`/gestion-facturas/${orden}`);
  };

  return (
    <div className="min-h-screen bg-white px-4 py-10 sm:px-6 md:px-12 lg:px-24">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#1e3a8a] mb-10 text-center">
        Ordenes Terminadas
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
                    onClick={() => handleRevisarOrden(orden.Orden)}
                    disabled={loadingId === orden.Orden}
                  >
                    <Search size={18} />
                    {loadingId === orden.Orden ? 'Cargando...' : 'Revisar'}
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

export default OrdenesFacturacion;
