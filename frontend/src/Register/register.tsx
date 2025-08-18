import { useState } from "react";
import axios, { AxiosError } from "axios";

export default function Register() {
  const [form, setForm] = useState({
    Username: "",
    Password: "",
    Nombre: "",
    Apellido: "",
    Celular: "",
    Rol: "Operario",
  });
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(" https://proyjohn.onrender.com/auth/register", form);
      setSuccess("Usuario registrado con éxito");
      setError("");
    } catch (err: unknown) {
      const axiosError = err as AxiosError<{ error: string }>;
      setError(axiosError.response?.data?.error || "Error al registrar");
      setSuccess("");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] px-4 py-10 sm:px-6 md:px-12 lg:px-20">
      <div className="w-full max-w-lg bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 md:p-10 text-white">
        <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-center mb-6 drop-shadow-md">
          Registrar Usuario
        </h2>

        {success && (
          <p className="text-green-400 bg-green-900/20 px-3 py-2 rounded text-sm mb-4 text-center border border-green-400/30">
            {success}
          </p>
        )}
        {error && (
          <p className="text-red-400 bg-red-900/20 px-3 py-2 rounded text-sm mb-4 text-center border border-red-400/30">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {Object.entries(form).map(([key, value]) =>
            key !== "Rol" ? (
              <div key={key}>
                <label className="block text-sm mb-1 capitalize text-blue-200">
                  {key}
                </label>
                <input
                  type={key === "Password" ? "password" : "text"}
                  name={key}
                  value={value}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded bg-[#1e293b] text-white border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
                  placeholder={`Ingrese ${key.toLowerCase()}`}
                  required
                />
              </div>
            ) : (
              <div key={key}>
                <label className="block text-sm mb-1 text-blue-200">Rol</label>
                <select
                  name="Rol"
                  value={form.Rol}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded bg-[#1e293b] text-white border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Operario">Operario</option>
                </select>
              </div>
            )
          )}

          <button
            type="submit"
            className="w-full py-2.5 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-lg transition-all shadow-md"
          >
            Registrar
          </button>
        </form>
      </div>
    </div>
  );
}
