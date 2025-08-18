import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Pencil, Trash2, Upload, Search } from 'lucide-react';
import logo from '../assets/LOGO[1].png';
import { Link } from 'react-router-dom';


interface Producto {
  ID: number;
  Referencia: string;
  Descripcion: string;
  Imagen: string | null;
}

const ProductosGaleria: React.FC = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [imagenInput, setImagenInput] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [imagenAmpliada, setImagenAmpliada] = useState<string | null>(null);

  const fetchProductos = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(' https://proyjohn.onrender.com/productos', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProductos(response.data);
    } catch (error) {
      console.error('Error al traer productos:', error);
    }
  };

  const actualizarImagen = async (id: number, nuevaUrl: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        ` https://proyjohn.onrender.com/productos/${id}/imagen`,
        { imagen: nuevaUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchProductos();
      setEditingId(null);
      setImagenInput('');
    } catch (error) {
      console.error('Error al actualizar imagen:', error);
    }
  };

const eliminarImagen = async (id: number) => {
  try {
    const token = localStorage.getItem('token');
    await axios.delete(` https://proyjohn.onrender.com/productos/${id}/imagen`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    // Actualizar en tiempo real la imagen a null en el producto correspondiente
    setProductos((prev) =>
      prev.map((prod) =>
        prod.ID === id ? { ...prod, Imagen: null } : prod
      )
    );
  } catch (error) {
    console.error('Error al eliminar imagen:', error);
  }
};

  useEffect(() => {
    fetchProductos();
  }, []);

  const productosFiltrados = productos.filter((p) =>
    p.Referencia.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-white-100 via-yellow-200 to-yellow-300 p-6 sm:p-10">
<div className="mb-14 flex flex-col items-center text-center px-2">
<Link to="/home">
  <img
    src={logo}
    alt="Logo"
    className="w-48 sm:w-56 md:w-64 lg:w-72 xl:w-60 h-auto mb-2 drop-shadow-xl transition-all duration-300 cursor-pointer"
  />
</Link>

</div>

      <h1 className="text-3xl font-serif font-bold text-blue-900 text-center mb-6 drop-shadow-md">
        Catálogo de Productos
      </h1>

      <div className="flex justify-center items-center gap-2 mb-8">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-2.5 text-blue-600 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por referencia..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-blue-400 bg-white text-blue-900 placeholder-blue-600 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {productosFiltrados.map((producto) => (
          <div
            key={producto.ID}
            className="bg-gray-100 border border-white-700 rounded-xl shadow-xl p-5 flex flex-col items-center text-white"
          >
            <div className="w-full h-48 mb-4 overflow-hidden flex items-center justify-center bg-gray-400 rounded">
              {producto.Imagen ? (
                <img
  src={producto.Imagen}
  alt={`Imagen de ${producto.Referencia}`}
  className="w-full h-full object-cover rounded cursor-pointer"
  onClick={() => setImagenAmpliada(producto.Imagen!)} // <- Esta línea hace que se vea
/>

              ) : (
                <span className="text-white/70 text-sm">Falta imagen</span>
              )}
            </div>

            <h2 className="text-lg font-bold text-center text-blue-500">{producto.Referencia}</h2>
            <p className="text-sm text-blue-300 text-center mb-4">
              {producto.Descripcion}
            </p>

            {editingId === producto.ID ? (
              <div className="w-full space-y-3">
               <input
  type="text"
  placeholder="URL de imagen"
  value={imagenInput}
  onChange={(e) => setImagenInput(e.target.value)}
  className="w-full px-3 py-2 text-sm rounded bg-white text-blue-900 border border-sky-400 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
/>

                <Button
                  onClick={() => actualizarImagen(producto.ID, imagenInput)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm shadow"
                >
                  Guardar
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-2 mt-auto">
                <Button
                  onClick={() => {
                    setEditingId(producto.ID);
                    setImagenInput(producto.Imagen || '');
                  }}
                  className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-3 py-1 flex items-center gap-1 rounded shadow"
                >
                  <Pencil className="w-4 h-4" /> Editar
                </Button>
                <Button
                  onClick={() => eliminarImagen(producto.ID)}
                  className="bg-blue-800 hover:bg-blue-900 text-white text-sm px-3 py-1 flex items-center gap-1 rounded shadow"
                >
                  <Trash2 className="w-4 h-4" /> Eliminar
                </Button>
                <Button
                  onClick={() => {
                    setEditingId(producto.ID);
                    setImagenInput('');
                  }}
                  className="bg-blue-700 hover:bg-blue-800 text-white text-sm px-3 py-1 flex items-center gap-1 rounded shadow"
                >
                  <Upload className="w-4 h-4" /> Agregar
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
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

export default ProductosGaleria;
