import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import {  useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, Save } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '../components/ui/dialog';
import type { DetalleOrden } from '../Types/ordenes-detalle';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import type { OrdenInfo } from '../Types/OrdenInfo';

dayjs.extend(utc);
dayjs.extend(timezone);

const OrdenDetalle: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [detalles, setDetalles] = useState<DetalleOrden[]>([]);
  const [loading, setLoading] = useState(true);
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [updated, setUpdated] = useState<Record<number, boolean>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [faltantes, setFaltantes] = useState<string[]>([]);
  const [modalFinalizar, setModalFinalizar] = useState(false);
  const [modalFaltantes, setModalFaltantes] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [ordenInfo, setOrdenInfo] = useState<OrdenInfo | null>(null);
const [observacionSacador, setObservacionSacador] = useState('');
const currentIndexRef = useRef(0);
const [buscarAbierto, setBuscarAbierto] = useState(false);
const [busqueda, setBusqueda] = useState('');
const [sugerencias, setSugerencias] = useState<string[]>([]);
const buscarRef = useRef<HTMLDivElement | null>(null);
const [imagenesPorReferencia, setImagenesPorReferencia] = useState<Record<string, string | null>>({});
const [imagenAmpliada, setImagenAmpliada] = useState<string | null>(null);




useEffect(() => {
  const fetchDetalles = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No hay token disponible");
        return;
      }

      // 👉 Traer detalles de la orden (SIEMPRE desde la BD)
      const detallesRes = await axios.get(
        `https://proyjohn.onrender.com/detalle-ordenes/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setDetalles(detallesRes.data);

      // 👉 Marcar updatedIniciales en base a cantidadReal vs cantidad
      const updatedIniciales: Record<number, boolean> = {};
      detallesRes.data.forEach((item: DetalleOrden) => {
        if (
          item.CantidadReal !== null &&
          item.CantidadReal !== undefined &&
          item.CantidadReal !== item.Cantidad
        ) {
          updatedIniciales[item.DetalleID] = true;
        }
      });

      setEdits({});
      setUpdated(updatedIniciales);

      // 👉 Traer info de la orden
      const ordenRes = await axios.get(
        `https://proyjohn.onrender.com/ordenes-info/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOrdenInfo(ordenRes.data);

    } catch (error) {
      console.error("Error al obtener la información:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchDetalles();
}, [id]);


   
  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      let closestIndex = 0;
      let smallestDistance = Infinity;

      cardsRef.current.forEach((card, index) => {
        if (card) {
          const rect = card.getBoundingClientRect();
          const distance = Math.abs(rect.top + rect.height / 2 - windowHeight / 2);
          if (distance < smallestDistance) {
            smallestDistance = distance;
            closestIndex = index;
          }
        }
      });

      currentIndexRef.current = closestIndex;
      setCurrentIndex(closestIndex);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
  if (busqueda.trim() === '') {
    setSugerencias([]);
    return;
  }

  const sugeridas = detalles
    .map((d) => d.Referencia)
    .filter((ref) => ref.toLowerCase().includes(busqueda.toLowerCase()));
    
  setSugerencias(sugeridas);
}, [busqueda, detalles]);

const irAReferencia = (ref: string) => {
  const index = detalles.findIndex((d) => d.Referencia === ref);
  if (index !== -1) {
    setBusqueda('');
    setBuscarAbierto(false);
    setTimeout(() => {
      setCurrentIndex(index);
      cardsRef.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 200);
  }
};
useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (
      buscarRef.current &&
      !buscarRef.current.contains(event.target as Node)
    ) {
      setBuscarAbierto(false);
      setBusqueda('');
    }
  };

  if (buscarAbierto) {
    document.addEventListener('mousedown', handleClickOutside);
  } else {
    document.removeEventListener('mousedown', handleClickOutside);
  }

  return () => {
    document.removeEventListener('mousedown', handleClickOutside);
  };
}, [buscarAbierto]);

//Flechas arriba y abajo
const scrollCard = (
  direction: 'up' | 'down',
  irAlExtremo: boolean = false
) => {
  if (irAlExtremo) {
    if (direction === 'up') {
      // Scroll al tope de la página
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Scroll al final del contenido
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }
    return;
  }

  // Lo demás queda igual
  const viewportMiddle = window.innerHeight / 2 + window.scrollY;
  let closestIndex = -1;
  let closestDistance = Infinity;

  cardsRef.current.forEach((el, index) => {
    if (!el) return;
    const elMiddle = el.offsetTop + el.offsetHeight / 2;
    const distance = Math.abs(viewportMiddle - elMiddle);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  if (closestIndex !== -1) {
    const newIndex =
      direction === 'up'
        ? Math.max(0, closestIndex - 1)
        : Math.min(detalles.length - 1, closestIndex + 1);

    currentIndexRef.current = newIndex;
    setCurrentIndex(newIndex);
    cardsRef.current[newIndex]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }
};



  const handleInputChange = (detalleId: number, value: string) => {
    setEdits((prev) => ({ ...prev, [detalleId]: value }));
    setUpdated((prev) => ({ ...prev, [detalleId]: false }));
  };

  const handleConfirm = (detalleId: number) => {
    setSelected(detalleId);
    setConfirmOpen(true);
  };

const updateCantidad = async () => {
  if (selected === null) return;

  const detalle = detalles.find((item) => item.DetalleID === selected);
  if (!detalle) return;

  const token = localStorage.getItem("token");
  const cantidadInput = edits[selected]?.trim();

  const cantidadNum =
    cantidadInput && cantidadInput !== ""
      ? parseInt(cantidadInput, 10)
      : detalle.Cantidad;

  if (isNaN(cantidadNum) || cantidadNum < 0) {
    alert("Cantidad inválida");
    return;
  }

  try {
    // 👉 Guardar directamente en la BD
    await axios.put(
      `https://proyjohn.onrender.com/detalle-ordenes/${selected}/cantidad-real`,
      { cantidadReal: cantidadNum },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    // 👉 Reflejar cambios en el frontend
    setDetalles((prev) =>
      prev.map((item) =>
        item.DetalleID === selected
          ? { ...item, CantidadReal: cantidadNum }
          : item
      )
    );

    // 👉 Marcar como actualizado (solo en memoria, ya está en la BD)
    setUpdated((prev) => ({
      ...prev,
      [selected]: true,
    }));

    // 👉 Limpiar input editado
    setEdits((prev) => {
      const copy = { ...prev };
      delete copy[selected];
      return copy;
    });

    setConfirmOpen(false);
  } catch (error) {
    console.error("Error al guardar cantidad:", error);
  }
};


  const guardarObservacionSacador = async () => {
  try {
    const token = localStorage.getItem('token');
    await axios.put(
      ` https://proyjohn.onrender.com/ordenes-info/${id}/observacion-sacador`,
      { observacion: observacionSacador },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert('Observación guardada con éxito');
  } catch (error) {
    console.error('Error al guardar la observación:', error);
    alert('Hubo un error al guardar la observación.');
  }
};
//si hay datos en la bbdd se limpia el update
useEffect(() => {
  if (detalles.length > 0 && detalles.every(d => d.CantidadReal !== null && d.CantidadReal !== undefined)) {
    setUpdated({}); // limpio el registro de cambios
  }
}, [detalles]);

const handleFinalizarOrden = () => {
  const todosConCantidadReal = detalles.every(
    (d) => d.CantidadReal !== null && d.CantidadReal !== undefined
  );

  if (!todosConCantidadReal) {
    const sinCantidadReal = detalles
      .filter((d) => d.CantidadReal == null)
      .map((d) => d.Referencia);

    setFaltantes(sinCantidadReal);
    setModalFaltantes(true);
    return;
  }

  // ✅ Solo validar updated si al menos uno tiene cantidadReal null originalmente (caso edición)
  const algunEditadoManualmente = Object.keys(updated).length > 0;

  if (algunEditadoManualmente) {
    const faltan = detalles
      .filter((d) => !updated[d.DetalleID])
      .map((d) => d.Referencia);

    if (faltan.length > 0) {
      setFaltantes(faltan);
      setModalFaltantes(true);
      return;
    }
  }

  setModalFinalizar(true);
};




  const confirmarFinalizacion = async () => {
    try {
      const token = localStorage.getItem('token');
      const ahora = dayjs().tz('America/Bogota');
      const fecha = ahora.format('YYYY-MM-DD');
      const fechaHora = ahora.format('YYYY-MM-DD HH:mm:ss.SSS');

      await axios.put(
        `https://proyjohn.onrender.com/ordenes/${id}/finalizar`,
        {
          FechaAlistamiento: fecha,
          FechaFinSacado: fechaHora,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('¡Orden finalizada con éxito!');
      setModalFinalizar(false);

      navigate('/home');
    } catch (err) {
      console.error('Error al finalizar la orden:', err);
    }
  };

  const scrollToDetalle = (detalleId: number) => {
  const index = detalles.findIndex((d) => d.DetalleID === detalleId);
  if (index !== -1) {
    setModalFaltantes(false); // Cerrás el modal primero

    // Esperás a que el modal se cierre visualmente antes de hacer scroll
    setTimeout(() => {
      setCurrentIndex(index);
      cardsRef.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300); // ajustá el delay si tu modal tiene animaciones más lentas
  }
};

useEffect(() => {
  const fetchImagenesProductos = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(' https://proyjohn.onrender.com/productos-detalles-con-imagen', {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Creamos un diccionario por referencia
      const imagenesMap: Record<string, string | null> = {};
      res.data.forEach((item: { Referencia: string; Imagen: string | null }) => {
        imagenesMap[item.Referencia] = item.Imagen;
      });

      setImagenesPorReferencia(imagenesMap);
    } catch (error) {
      console.error('Error al traer imágenes de productos:', error);
    }
  };

  fetchImagenesProductos();
}, []);

//Flechas up del todo, down del todo
let holdTimeout: ReturnType<typeof setTimeout>;
let wasHeld = false;

const handleHoldStart = (direction: 'up' | 'down') => {
  wasHeld = false;

  holdTimeout = setTimeout(() => {
    wasHeld = true;
    scrollCard(direction, true); // Ir al extremo
  }, 1500);
};

const handleHoldEnd = (direction: 'up' | 'down') => {
  clearTimeout(holdTimeout);

  if (!wasHeld) {
    scrollCard(direction); // Scroll normal
  }
};




  if (loading) {
    return <div className="p-6 text-center text-gray-600">Cargando detalles...</div>;
  }

  if (!detalles.length) {
    return (
      <div className="p-6 text-center text-red-600 font-semibold">
        No se encontraron detalles para esta orden.
      </div>
    );
  }

  return (
    <div className="relative p-4 bg-gradient-to-br from-gray-100 to-white min-h-screen ">

{ordenInfo && (
  <div className="bg-white shadow-md rounded-xl p-4 border border-gray-200 space-y-2">
    <h2 className="text-xl font-bold text-indigo-700">Orden #{ordenInfo?.Orden}</h2>
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-3">
      {[
        { label: 'Cliente', value: ordenInfo.Cliente },
        { label: 'Fecha de Creación', value: dayjs(ordenInfo.FechaCreacion).format('YYYY-MM-DD') },
        { label: 'Vendedor', value: ordenInfo.Vendedor },
        { label: 'Ciudad', value: ordenInfo.Ciudad },
        { label: 'Departamento', value: ordenInfo.Departamento },
        { label: 'Dirección', value: ordenInfo.Direccion },
        { label: 'Observación del Cliente', value: ordenInfo.Observaciones || '—' },
      ].map(({ label, value }) => (
        <div key={label} className="flex flex-col text-sm">
          <span className="text-gray-500 font-medium">{label}</span>
          <span className="text-gray-800 font-semibold">{value}</span>
        </div>
      ))}
    </div>
  </div>
)}

          {detalles.map((detalle, index) => (
      <Card
        key={detalle.DetalleID}
        ref={(el) => { cardsRef.current[index] = el; }}
        className="shadow-md border border-gray-200 rounded-2xl bg-white transition hover:shadow-lg"
      >
        <CardContent className="p-4 flex flex-col md:flex-row md:items-start justify-between w-full gap-4">
          {imagenesPorReferencia[detalle.Referencia] ? (
            <div className="w-full md:w-40 lg:w-48 xl:w-56 mb-4 md:mb-0 flex-shrink-0">
              <img
                src={imagenesPorReferencia[detalle.Referencia] as string}
                alt={`Imagen de ${detalle.Referencia}`}
                className="w-full h-auto rounded-md object-cover border border-gray-300 shadow cursor-pointer"
  onClick={() => setImagenAmpliada(imagenesPorReferencia[detalle.Referencia] as string)}
              />
            </div>
          ) : (
            <div className="w-full md:w-40 lg:w-48 xl:w-56 h-32 flex items-center justify-center bg-gray-200 rounded-md border border-gray-300 text-gray-500 text-sm mb-4 md:mb-0 flex-shrink-0">
              Falta imagen
            </div>
          )}
           <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-3 w-full">
              {[ 
                { label: 'Orden', value: detalle.OrdenID },
                { label: 'Ubicación', value: detalle.Ubicacion },
                { label: 'Referencia', value: detalle.Referencia },
                { label: 'Descripción', value: detalle.Descripcion },
                { label: 'Cantidad', value: detalle.Cantidad ?? '-' },
                { label: 'Cantidad Real', value: detalle.CantidadReal ?? '-' },
                { label: 'Valor Unitario', value: `$${detalle.ValorUnitario.toFixed(2)}` },
                { label: 'Detalle Adicional', value: detalle.DetalleAdicional || '-' },
              ].map(({ label, value }, idx) => (
                <div key={`${detalle.DetalleID}-${label}-${idx}`} className="flex flex-col items-start space-y-1 min-w-0">
                  <span className="text-xs font-medium text-gray-500 uppercase">{label}</span>
                  <span className="text-sm font-semibold text-gray-800 break-words">{value}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-2 min-w-[200px] justify-end md:ml-4 w-full md:w-auto">
  {detalle.CantidadReal !== null && detalle.CantidadReal !== undefined ? (
    // ✅ Ya hay cantidad real → mostrar tilde
    <CheckCircle className="text-green-500 mx-auto md:mx-0" size={48} />
  ) : (
    // ❌ No hay cantidad real → mostrar input y guardar
    <div className="flex flex-col gap-2 w-full md:w-auto">
      <Input
        type="number"
        placeholder="Cantidad"
        value={edits[detalle.DetalleID] ?? ''}
        onChange={(e) => handleInputChange(detalle.DetalleID, e.target.value)}
        className="w-full max-w-[80px] h-8 text-sm px-2 border-gray-300"
      />
      <Button
        variant="default"
        className="h-8 px-3 text-sm shadow text-white bg-indigo-600 hover:bg-indigo-700"
        onClick={() => handleConfirm(detalle.DetalleID)}
      >
        <Save className="mr-1" size={14} />
        Guardar
      </Button>
    </div>
  )}
</div>

          </CardContent>
        </Card>
      ))}

{/* Botones flotantes de navegación y búsqueda */}
<div className="fixed top-1/2 right-4 transform -translate-y-1/2 flex flex-col space-y-3 z-50">
  {/* Botón de búsqueda */}
  <div className="relative">
    <button
      onClick={() => setBuscarAbierto(!buscarAbierto)}
      className="w-14 h-14 flex items-center justify-center rounded-full 
        bg-blue-200/70 text-blue-700 hover:bg-blue-300/80 shadow-lg"
      aria-label="Buscar referencia"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-7 w-7"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    </button>

    {buscarAbierto && (
      <div
        ref={buscarRef}
        className="absolute right-16 top-1/2 -translate-y-1/2 bg-white border shadow-lg rounded-lg p-3 w-64 z-50"
      >
        <Input
          placeholder="Buscar referencia..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="mb-2"
        />
        {sugerencias.length > 0 && (
          <ul className="max-h-48 overflow-y-auto text-sm">
            {sugerencias.map((ref, index) => (
              <li
                key={index}
                className="cursor-pointer px-2 py-1 hover:bg-indigo-100 rounded"
                onClick={() => irAReferencia(ref)}
              >
                {ref}
              </li>
            ))}
          </ul>
        )}
      </div>
    )}
  </div>

  {/* Flecha hacia arriba */}
<button
  onMouseDown={() => handleHoldStart('up')}
  onMouseUp={() => handleHoldEnd('up')}
  onMouseLeave={() => clearTimeout(holdTimeout)}
  onTouchStart={() => handleHoldStart('up')}
  onTouchEnd={() => handleHoldEnd('up')}
  disabled={currentIndex === 0}
  className={`w-14 h-14 flex items-center justify-center rounded-full 
    ${currentIndex === 0 
      ? 'bg-blue-100 text-blue-400 cursor-not-allowed shadow-none' 
      : 'bg-blue-200/70 text-blue-700 hover:bg-blue-300/80 shadow-lg'}`}
  aria-label="Scroll Up"
>
  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 4l-7 7h4v9h6v-9h4l-7-7z" />
  </svg>
</button>



  {/* Flecha hacia abajo */}
<button
  onMouseDown={() => handleHoldStart('down')}
  onMouseUp={() => handleHoldEnd('down')}
  onMouseLeave={() => clearTimeout(holdTimeout)}
  onTouchStart={() => handleHoldStart('down')}
  onTouchEnd={() => handleHoldEnd('down')}
  disabled={currentIndex === detalles.length - 1}
  className={`w-14 h-14 flex items-center justify-center rounded-full 
    ${currentIndex === detalles.length - 1 
      ? 'bg-blue-100 text-blue-400 cursor-not-allowed shadow-none' 
      : 'bg-blue-200/70 text-blue-700 hover:bg-blue-300/80 shadow-lg'}`}
  aria-label="Scroll Down"
>
  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 20l7-7h-4V4h-6v9H5l7 7z" />
  </svg>
</button>


</div>
<div className="bg-white shadow-lg rounded-xl p-4 border mt-6 space-y-4">
  <h3 className="text-lg font-semibold text-indigo-700">Observaciones del Sacador</h3>
  <Input
    placeholder="Escribí una observación (opcional)"
    value={observacionSacador}
    onChange={(e) => setObservacionSacador(e.target.value)}
    className="w-full"
  />
  <Button
    onClick={guardarObservacionSacador}
    className="bg-blue-600 text-white hover:bg-blue-700"
  >
    Guardar Observación
  </Button>
</div>


      <Button onClick={handleFinalizarOrden} className="bg-green-600 text-white mt-4">
        Finalizar Pedido
      </Button>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
  <DialogContent className="bg-white p-6 rounded-lg shadow-lg max-h-[80vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>Confirmar selección de producto</DialogTitle>
      <DialogDescription>
        Esta acción actualizará la cantidad seleccionada del producto actual en la orden.
      </DialogDescription>
    </DialogHeader>
    <p>
      ¿Deseás actualizar la cantidad a{' '}
      <strong>
        {selected !== null ? (
          edits[selected] && edits[selected].trim() !== ''
            ? edits[selected]
            : detalles.find(item => item.DetalleID === selected)?.Cantidad ?? ''
        ) : ''}
      </strong>
      ?
    </p>
    <DialogFooter className="mt-4">
      <Button onClick={updateCantidad}>Confirmar</Button>
      <Button variant="outline" onClick={() => setConfirmOpen(false)}>
        Cancelar
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

<Dialog open={modalFaltantes} onOpenChange={setModalFaltantes}>
  <DialogContent className="bg-white p-6 rounded-lg shadow-lg max-h-[80vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>Productos sin Seleccionar</DialogTitle>
      <DialogDescription>
        Estos productos aún no tienen cantidad asignada. Seleccioná para completar su información.
      </DialogDescription>
    </DialogHeader>
    <ul className="list-disc ml-6 space-y-2">
      {faltantes.map((ref, i) => {
        const detalle = detalles.find((d) => d.Referencia === ref);
        return (
          <li
            key={i}
            className="cursor-pointer text-blue-600 hover:underline"
            onClick={() => scrollToDetalle(detalle?.DetalleID ?? -1)}
          >
            {ref}
          </li>
        );
      })}
    </ul>

    <DialogFooter>
      <Button onClick={() => setModalFaltantes(false)}>Cerrar</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

<Dialog open={modalFinalizar} onOpenChange={setModalFinalizar}>
  <DialogContent className="bg-white p-6 rounded-lg shadow-lg max-h-[80vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>Confirmar finalización</DialogTitle>
      <DialogDescription>
        Al finalizar se registrarán la fecha actual y el responsable del alistamiento.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button onClick={confirmarFinalizacion}>Finalizar</Button>
      <Button variant="outline" onClick={() => setModalFinalizar(false)}>Cancelar</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

{imagenAmpliada && (
  <div className="fixed inset-0 z-50 bg-black bg-opacity-80 flex items-center justify-center">
    <div className="relative max-w-3xl w-full px-4">
      <button
        onClick={() => setImagenAmpliada(null)}
        className="absolute top-2 right-2 text-white bg-black bg-opacity-60 hover:bg-opacity-80 rounded-full p-1"
      >
        ❌
      </button>
      <img
        src={imagenAmpliada}
        alt="Imagen ampliada"
        className="w-full h-auto rounded shadow-lg object-contain max-h-[90vh]"
      />
    </div>
  </div>
)}

    </div>
  );
};

export default OrdenDetalle;