import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Label } from '../components/label';
import { CheckCircle } from 'lucide-react';

interface TareaPendiente {
  TareaID: number;
  NombreTarea: string;
  Descripcion: string;
  EstadoTarea: string;
  Evidencia: string | null;
  NombreOperario: string;
}

const FinalizarTareasLista: React.FC = () => {
  const [tareas, setTareas] = useState<TareaPendiente[]>([]);
  const [usuarioId, setUsuarioId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [archivos, setArchivos] = useState<{ [tareaId: number]: File | null }>({});
  const [notas, setNotas] = useState<{ [tareaId: number]: string }>({});
  const [tareasFinalizadas, setTareasFinalizadas] = useState<Set<number>>(new Set());

  useEffect(() => {
    const id = localStorage.getItem('usuarioId');
    if (id) {
      setUsuarioId(parseInt(id));
    }
  }, []);

  useEffect(() => {
    const fetchTareas = async () => {
      if (!usuarioId) return;

      try {
        const res = await axios.get(`https://proyjohn.onrender.com/tareas-asignadas/${usuarioId}`);
        if (res.data.success) {
          setTareas(res.data.tareas);
        } else {
          setMensaje('No se pudieron cargar las tareas.');
        }
      } catch (error) {
        console.error(error);
        setMensaje('Error al cargar tareas');
      }
    };

    fetchTareas();
  }, [usuarioId]);

 const handleSubmit = async (e: React.FormEvent, tareaId: number) => {
  e.preventDefault();
  const archivo = archivos[tareaId];
  const nota = notas[tareaId] || '';

  if (!archivo) {
    setMensaje('Debe seleccionar un archivo.');
    return;
  }

  if (!usuarioId) {
    setMensaje('No se pudo determinar el usuario.');
    return;
  }

  try {
    setLoading(true);

    // 1. 🔐 Pedir URL firmada desde backend
    const resUrl = await axios.post('https://proyjohn.onrender.com/obtener-url-subida', {
      fileName: archivo.name,
      fileType: archivo.type,
    });

    const { uploadUrl, blobUrl } = resUrl.data;

    // 2. 📤 Subir directamente a Azure Blob con fetch
    await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'x-ms-blob-type': 'BlockBlob',
        'Content-Type': archivo.type,
      },
      body: archivo,
    });

    // 3. 💾 Notificar al backend que la tarea fue finalizada y pasarle el blobUrl
    const resFinal = await axios.put(`https://proyjohn.onrender.com/tarea/${tareaId}/finalizar`, {
      subidoPor: usuarioId,
      evidenciaUrl: blobUrl,
      notas: nota,
    });

    setMensaje(resFinal.data.mensaje || 'Tarea finalizada.');
    setArchivos((prev) => ({ ...prev, [tareaId]: null }));
    setNotas((prev) => ({ ...prev, [tareaId]: '' }));
    setTareasFinalizadas((prev) => new Set(prev).add(tareaId));
  } catch (err) {
    console.error(err);
    setMensaje('Error al subir evidencia.');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="space-y-6 p-6 max-w-3xl mx-auto">
      {mensaje && <p className="text-sm text-center text-indigo-600">{mensaje}</p>}

      {tareas.map((tarea) => (
        <form
          key={tarea.TareaID}
          onSubmit={(e) => handleSubmit(e, tarea.TareaID)}
          className="bg-white border shadow-md rounded-lg p-6 space-y-4 relative"
        >
          <h2 className="text-lg font-bold text-indigo-700">Tarea: {tarea.NombreTarea}</h2>
          <p className="text-sm text-gray-700">
            <strong>Descripción:</strong> {tarea.Descripcion}
          </p>
          <p className="text-sm text-gray-700">
            <strong>Estado:</strong> {tarea.EstadoTarea}
          </p>

          {/* Mostrar evidencia si existe */}
          {tarea.Evidencia ? (
            <div className="space-y-2">
              <img
                src={tarea.Evidencia}
                alt="Evidencia"
                className="w-full max-w-xs border rounded"
              />
              <p className="text-green-600 text-sm italic">Ya hay evidencia registrada.</p>
            </div>
          ) : tareasFinalizadas.has(tarea.TareaID) ? (
            <div className="flex items-center gap-2 text-green-600 font-medium">
              <CheckCircle className="w-5 h-5" />
              Tarea finalizada
            </div>
          ) : (
            <>
              <div>
                <Label className="text-sm">Subir evidencia</Label>
                <Input
                  type="file"
                  accept="image/*,video/*,application/pdf"
                  onChange={(e) =>
                    setArchivos((prev) => ({
                      ...prev,
                      [tarea.TareaID]: e.target.files?.[0] || null,
                    }))
                  }
                />
              </div>

              <div>
                <Label className="text-sm">Notas (opcional)</Label>
                <Input
                  type="text"
                  placeholder="Observaciones"
                  value={notas[tarea.TareaID] || ''}
                  onChange={(e) =>
                    setNotas((prev) => ({ ...prev, [tarea.TareaID]: e.target.value }))
                  }
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                {loading ? 'Enviando...' : 'Finalizar tarea'}
              </Button>
            </>
          )}
        </form>
      ))}
    </div>
  );
};

export default FinalizarTareasLista;
