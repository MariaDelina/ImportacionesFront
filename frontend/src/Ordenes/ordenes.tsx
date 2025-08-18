import React, { useEffect, useState } from "react";
import axios from "axios";

interface Orden {
  Orden: number;
  Estado?: string;
  FechaAlistamiento?: string;
  Sacador?: string;
  FechaInicioSacado?: string;
  FechaFinSacado?: string;
}

const Ordenes: React.FC = () => {
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchOrdenes = async () => {
    try {
      setLoading(true);
      const response = await axios.get(" https://proyjohn.onrender.com/ordenes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setOrdenes(response.data);
      setError("");
    } catch (err: unknown) {
      setError("Error al cargar las órdenes");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdenes();
  }, []);

  const handleStart = async (id: number) => {
    try {
      await axios.post(
        ` https://proyjohn.onrender.com/orden/${id}/sacado/start`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchOrdenes();
    } catch (error) {
      console.error("Error al comenzar orden:", error);
      alert("No se pudo comenzar la orden.");
    }
  };

  const handleFinish = async (id: number) => {
    try {
      await axios.post(
        ` https://proyjohn.onrender.com/orden/${id}/sacado/finish`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchOrdenes();
    } catch (error) {
      console.error("Error al finalizar orden:", error);
      alert("No se pudo finalizar la orden.");
    }
  };

  if (loading) return <p className="text-center mt-6">Cargando órdenes...</p>;
  if (error) return <p className="text-center mt-6 text-red-600">{error}</p>;

  return (
    <div className="max-w-4xl mx-auto mt-8 px-4">
      <h2 className="text-2xl font-bold mb-4">Listado de Órdenes</h2>
      <table className="min-w-full bg-white border border-gray-200 rounded-md shadow-md">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="py-2 px-4 border-b">Orden</th>
            <th className="py-2 px-4 border-b">Estado</th>
            <th className="py-2 px-4 border-b">Fecha Alistamiento</th>
            <th className="py-2 px-4 border-b">Sacador</th>
            <th className="py-2 px-4 border-b">Fecha Inicio Sacado</th>
            <th className="py-2 px-4 border-b">Fecha Fin Sacado</th>
            <th className="py-2 px-4 border-b">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {ordenes.map((orden) => (
            <tr key={orden.Orden} className="hover:bg-gray-50">
              <td className="py-2 px-4 border-b">{orden.Orden}</td>
              <td className="py-2 px-4 border-b">{orden.Estado || "-"}</td>
              <td className="py-2 px-4 border-b">{orden.FechaAlistamiento || "-"}</td>
              <td className="py-2 px-4 border-b">{orden.Sacador || "-"}</td>
              <td className="py-2 px-4 border-b">{orden.FechaInicioSacado || "-"}</td>
              <td className="py-2 px-4 border-b">{orden.FechaFinSacado || "-"}</td>
              <td className="py-2 px-4 border-b flex gap-2">
                <button
                  className="bg-yellow-400 hover:bg-yellow-500 text-white py-1 px-3 rounded-md"
                  onClick={() => handleStart(orden.Orden)}
                >
                  Comenzar Orden
                </button>
                <button
                  className="bg-yellow-400 hover:bg-yellow-500 text-white py-1 px-3 rounded-md"
                  onClick={() => handleFinish(orden.Orden)}
                >
                  Finalizar Orden
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Ordenes;
