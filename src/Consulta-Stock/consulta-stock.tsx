import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Search, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../assets/LOGO[1].png";

export default function StockChecker() {
  const [referencia, setReferencia] = useState("");
  const [todasReferencias, setTodasReferencias] = useState<string[]>([]);
  const [mostrarLista, setMostrarLista] = useState(false);
  const [mensaje, setMensaje] = useState<null | { tipo: string; texto: string }>(
    null
  );
  const [indiceSeleccionado, setIndiceSeleccionado] = useState(-1);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const [recienBuscado, setRecienBuscado] = useState(false);
  const [inputChanged, setInputChanged] = useState(false);


  // 🔹 Cargar todas las referencias
  useEffect(() => {
    const fetchReferencias = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("https://proyjohn.onrender.com/productos-referencias", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTodasReferencias(res.data.map((r: any) => r.Referencia));
      } catch (err) {
        console.error("Error cargando referencias:", err);
      }
    };
    fetchReferencias();
  }, []);

  // 🔹 Buscar disponibilidad de stock
const buscar = async (ref?: string) => {
   const referenciaFinal = ref || referencia;
  if (!referenciaFinal) return;
console.log(recienBuscado)
  setRecienBuscado(true);
  setInputChanged(false);

  try {
    const token = localStorage.getItem("token");
    const res = await axios.get(
      `https://proyjohn.onrender.com/productos/${referenciaFinal}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const producto = res.data;
    setMostrarLista(false); // cerrar lista
    setIndiceSeleccionado(-1);
    setReferencia(referenciaFinal);

    if (producto.Stock <= 0) {
      setMensaje({ tipo: "error", texto: "❌ No hay stock disponible" });
    } else {
      setMensaje({
        tipo: "ok",
        texto: `✅ Hay stock disponible: ${producto.Stock} unidades`,
      });
    }
  } catch (err: any) {
    setMostrarLista(false);
    setIndiceSeleccionado(-1);
    setMensaje({ tipo: "error", texto: "⚠️ Producto no encontrado" });
  } finally {
    setTimeout(() => setRecienBuscado(false), 100); // luego desbloqueamos
  }
};

// 🔹 Filtrar referencias según input
const referenciasFiltradas = todasReferencias.filter((ref) =>
  ref.toLowerCase().includes(referencia.toLowerCase())
);

useEffect(() => {
  if (inputChanged && referencia.length > 0 && referenciasFiltradas.length > 0) {
    setMostrarLista(true);
    setIndiceSeleccionado(-1);
  } else {
    setMostrarLista(false);
  }
}, [referencia, inputChanged]);




  // 🔹 Manejar teclado (flechas + Enter)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!mostrarLista) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndiceSeleccionado((prev) =>
        prev < referenciasFiltradas.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndiceSeleccionado((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (indiceSeleccionado >= 0) {
        const seleccionada = referenciasFiltradas[indiceSeleccionado];
        setReferencia(seleccionada);
        buscar(seleccionada);
      } else {
        buscar(referencia);
      }
    }
  };

  // 🔹 Click afuera para cerrar lista
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        contenedorRef.current &&
        !contenedorRef.current.contains(e.target as Node)
      ) {
        setMostrarLista(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

 return (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-white p-6">
    <img src={logo} alt="Logo" className="w-40 h-40 mb-6 drop-shadow-lg" />

    <div
      ref={contenedorRef}
      className="flex items-center w-full max-w-md bg-white rounded-2xl shadow-md p-2 border border-gray-200 mb-4 relative"
    >
     <input
  type="text"
  value={referencia}
  onChange={(e) => {
    setReferencia(e.target.value);
    setInputChanged(true); // marcamos que hubo cambio
  }}
  onKeyDown={handleKeyDown}
  placeholder="Buscar referencia..."
  className="flex-1 px-4 py-2 outline-none rounded-l-2xl"
/>


      <button
        onClick={() => buscar()}
        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl flex items-center gap-1 transition"
      >
        <Search size={20} />
        Buscar
      </button>

      <button
        onClick={() => setMostrarLista(!mostrarLista)}
        className="ml-2 bg-gray-200 hover:bg-gray-300 text-gray-700 p-2 rounded-xl transition"
      >
        <ChevronDown
          size={20}
          className={`transform transition-transform ${
            mostrarLista ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>

      <AnimatePresence>
        {mostrarLista && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 w-full bg-white border border-gray-200 rounded-xl shadow-md max-h-64 overflow-y-auto mt-2 z-10"
          >
            {referenciasFiltradas.length > 0 ? (
              referenciasFiltradas.map((ref, i) => (
                <div
                  key={i}
                  onClick={() => {
                    setReferencia(ref);
                    buscar(ref); // Esto cierra la lista automáticamente
                  }}
                  className={`px-4 py-2 cursor-pointer transition ${
                    i === indiceSeleccionado
                      ? "bg-indigo-200"
                      : "hover:bg-indigo-100"
                  }`}
                >
                  {ref}
                </div>
              ))
            ) : (
              <div className="px-4 py-2 text-gray-500">
                No hay coincidencias
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>

    <AnimatePresence>
      {mensaje && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          transition={{ duration: 0.4 }}
          className={`mt-6 px-6 py-4 rounded-2xl shadow-lg text-white text-lg font-semibold ${
            mensaje.tipo === "ok" ? "bg-green-500" : "bg-red-500"
          }`}
        >
          {mensaje.texto}
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

}
