import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Tarea {
  TareaID: number;
  NombreTarea: string;
  Descripcion: string;
  EstadoTarea: string;
  Evidencia: string | null;
}

const ListaTareasEnProceso: React.FC = () => {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [usuarioId, setUsuarioId] = useState<number | null>(null);

  useEffect(() => {
    const idStr = localStorage.getItem('usuarioId');
    if (idStr) setUsuarioId(parseInt(idStr, 10));
  }, []);

  useEffect(() => {
    const fetchTareas = async () => {
      if (!usuarioId) return;

      try {
        const response = await axios.get(
          `https://proyjohn.onrender.com/tareas-en-proceso/${usuarioId}`
        );
        if (response.data.success && Array.isArray(response.data.tareas)) {
          setTareas(response.data.tareas);
        } else {
          console.warn('Respuesta inesperada del backend');
        }
      } catch (error) {
        console.error('Error al obtener tareas en proceso:', error);
      }
    };

    fetchTareas();
  }, [usuarioId]);

  return (
    <div className="p-6 space-y-6">
      {tareas.length === 0 ? (
        <p className="text-center text-gray-500 italic">
          No hay tareas en proceso asignadas.
        </p>
      ) : (
        tareas.map((tarea) => (
          <div
            key={tarea.TareaID}
            className="bg-white shadow-lg rounded-lg p-6 border border-gray-200 space-y-3"
          >
            <h3 className="text-xl font-semibold text-indigo-700">
              {tarea.NombreTarea}
            </h3>

            <p className="text-sm text-gray-700">
              <strong>Descripción:</strong> {tarea.Descripcion}
            </p>

            {tarea.Evidencia ? (
              <div className="mt-2">
             <img
  src={tarea.Evidencia || ''}
  alt="Evidencia"
  className="w-full max-w-sm border rounded shadow-md"
/>


              </div>
            ) : (
              <p className="text-sm text-red-500 italic">Sin evidencia</p>
            )}

            <p className="text-sm text-gray-600">
              <strong>Estado:</strong>{' '}
              <span className="text-blue-600 font-medium">{tarea.EstadoTarea}</span>
            </p>
          </div>
        ))
      )}
    </div>
  );
};

export default ListaTareasEnProceso;
