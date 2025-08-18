import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { ClipboardList } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';

interface Operario {
  UsuarioID: number;
  Nombre: string;
  Apellido: string;
}

interface Orden {
  Orden: number;
  Estado: string;
  Cliente: string;
  Vendedor: string;
}

const FormularioCrearTarea = () => {
  const [operarios, setOperarios] = useState<Operario[]>([]);
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    tipoTarea: '',
    frecuencia: '',
    fechaAsignacion: '',
    fechaVencimiento: '',
  });
  const [operarioId, setOperarioId] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [ordenSeleccionada, setOrdenSeleccionada] = useState<number | null>(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [asignaciones, setAsignaciones] = useState<Record<number, string>>({});

  const creadoPor = localStorage.getItem('usuarioId');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [resOperarios, resOrdenes] = await Promise.all([
          axios.get('https://proyjohn.onrender.com/usuarios-operarios', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('https://proyjohn.onrender.com/ordenes', { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setOperarios(resOperarios.data);
        setOrdenes(resOrdenes.data);
      } catch (err) {
        console.error('Error al cargar datos', err);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!operarioId || !creadoPor) {
      alert('Debes seleccionar un operario y estar logueado.');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'https://proyjohn.onrender.com/crear-con-asignacion',
        { ...formData, operarioId, creadoPor },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Tarea creada y asignada con éxito ✅');
      setFormData({ nombre: '', descripcion: '', tipoTarea: '', frecuencia: '', fechaAsignacion: '', fechaVencimiento: '' });
      setOperarioId('');
    } catch (err) {
      console.error(err);
      alert('Hubo un error al crear la tarea');
    }
  };

  const asignarOrden = async () => {
    try {
      if (!ordenSeleccionada || !asignaciones[ordenSeleccionada]) return;
      const token = localStorage.getItem('token');
      await axios.put(
        `https://proyjohn.onrender.com/ordenes/${ordenSeleccionada}/asignar`,
        { operarioId: asignaciones[ordenSeleccionada] },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Orden asignada correctamente ✅');
      setModalAbierto(false);
    } catch (err) {
      console.error('Error al asignar la orden:', err);
      alert('Hubo un error ❌');
    }
  };

  const ordenesFiltradas = ordenes.filter((orden) =>
    orden.Orden.toString().includes(busqueda.trim())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Formulario creación de tarea */}
      <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6 border border-gray-200">
        <h2 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-indigo-600" /> Crear nueva tarea
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Campos omitidos por brevedad */}

          <div className="md:col-span-2">
            <label className="text-sm text-gray-600 font-medium">Asignar a operario</label>
            <select
              value={operarioId}
              onChange={(e) => setOperarioId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 mt-1"
              required
            >
              <option value="">Seleccione un operario</option>
              {operarios.map((op) => (
                <option key={op.UsuarioID} value={op.UsuarioID}>
                  {op.Nombre} {op.Apellido}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex justify-center">
            <Button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded-lg shadow-md">
              Guardar tarea
            </Button>
          </div>
        </form>
      </div>

      {/* Formulario asignar orden */}
      <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6 border border-gray-200">
        <h2 className="text-2xl font-bold text-indigo-700 mb-4">Asignar órdenes a operarios</h2>
        <Input
          type="text"
          placeholder="Buscar por número de orden..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full"
        />
        <table className="w-full text-sm text-gray-700 border mt-4">
          <thead className="bg-indigo-100 text-indigo-800">
            <tr>
              <th className="p-2 border">Orden</th>
              <th className="p-2 border">Cliente</th>
              <th className="p-2 border">Vendedor</th>
              <th className="p-2 border">Estado</th>
              <th className="p-2 border">Operario</th>
              <th className="p-2 border">Acción</th>
            </tr>
          </thead>
          <tbody>
            {ordenesFiltradas.map((orden) => (
              <tr key={orden.Orden} className="border-t">
                <td className="p-2 border">{orden.Orden}</td>
                <td className="p-2 border">{orden.Cliente}</td>
                <td className="p-2 border">{orden.Vendedor}</td>
                <td className="p-2 border">{orden.Estado}</td>
                <td className="p-2 border">
                  <select
                    className="border rounded p-1"
                    value={asignaciones[orden.Orden] || ''}
                    onChange={(e) => setAsignaciones((prev) => ({ ...prev, [orden.Orden]: e.target.value }))}
                  >
                    <option value="">Seleccionar</option>
                    {operarios.map((op) => (
                      <option key={op.UsuarioID} value={op.UsuarioID}>
                        {op.Nombre} {op.Apellido}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-2 border text-center">
                  <Button
                    disabled={!asignaciones[orden.Orden]}
                    onClick={() => {
                      setOrdenSeleccionada(orden.Orden);
                      setModalAbierto(true);
                    }}
                    className={`underline text-sm font-semibold rounded px-4 py-2 transition-all
                      ${
                        !asignaciones[orden.Orden]
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-cyan-500 hover:bg-cyan-600 text-white underline-offset-2 shadow-md'
                      }`}
                  >
                    Asignar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Dialog open={modalAbierto} onOpenChange={setModalAbierto}>
          <DialogContent className="bg-white p-6 rounded-xl shadow-lg">
            <DialogHeader>
              <DialogTitle className="text-lg text-gray-800 font-bold">
                ¿Asignar la orden #{ordenSeleccionada}?
              </DialogTitle>
            </DialogHeader>
            <div className="flex justify-center gap-4 mt-4">
              <Button onClick={asignarOrden} className="bg-green-600 hover:bg-green-700">
                Sí, asignar
              </Button>
              <Button variant="outline" onClick={() => setModalAbierto(false)} className="border-gray-400">
                Cancelar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default FormularioCrearTarea;
