import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios, { AxiosError } from "axios";

export default function Login() {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();

  console.log("Intentando login con:", nombre, password);

  try {
    const response = await axios.post("https://proyjohn.onrender.com/auth/login", {
      Nombre: nombre,
      Password: password,
    });


    localStorage.setItem("token", response.data.token);
    localStorage.setItem("rol", response.data.rol);
    localStorage.setItem("usuarioId", response.data.usuarioId.toString());

    console.log("Login OK, navegando a /home");
    navigate("/home");
  } catch (err: unknown) {
    console.error("Error login frontend:", err);
    const axiosError = err as AxiosError<{ error: string }>;
    setError(axiosError.response?.data?.error || "Error desconocido");
  }
};


  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] px-4 py-10 sm:px-6 md:px-12 lg:px-20">
      <div className="w-full max-w-md bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 text-white">
        <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-center mb-6 drop-shadow-md">
          Iniciar sesión
        </h2>

        {error && (
          <p className="text-red-400 bg-red-900/20 px-3 py-2 rounded text-sm mb-4 text-center border border-red-400/30">
            {error}
          </p>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm mb-1 text-blue-200">Usuario</label>
            <input
              type="text"
              className="w-full px-4 py-2 rounded bg-[#1e293b] text-white border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
              placeholder="Tu nombre de usuario"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-blue-200">Contraseña</label>
            <input
              type="password"
              className="w-full px-4 py-2 rounded bg-[#1e293b] text-white border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#1e3a8a] hover:bg-[#3b82f6] text-white font-semibold rounded-lg transition-all shadow-md"
          >
            Entrar
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-blue-200">
          ¿No tenés usuario?{" "}
          <Link to="/register" className="text-blue-400 hover:underline font-semibold">
            Registrate acá
          </Link>
        </div>
      </div>
    </div>
  );
}
