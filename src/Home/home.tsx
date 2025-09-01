import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import logo from '../assets/LOGO[1].png';
import { useEffect, useState } from 'react';

export default function Home() {
  const navigate = useNavigate();
  const [esManager, setEsManager] = useState(false);

  useEffect(() => {
    const rol = localStorage.getItem('rol');
    setEsManager(rol === 'Manager');
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-tr from-[#0f172a] via-[#1e293b] to-[#0f172a] px-4 py-8 sm:px-6 md:px-10 lg:px-16">
      {/* Logo y Título */}
      <div className="mb-16 flex flex-col items-center text-center">
        <img
          src={logo}
          alt="Logo"
          className="w-28 sm:w-36 md:w-40 lg:w-48 h-auto mb-4 drop-shadow-lg transition-all duration-300"
        />
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-semibold text-white tracking-wide drop-shadow-md">
          Sistema para Gestión de Pedidos
        </h1>
      </div>

      {/* Botones */}
      <div className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg grid grid-cols-1 gap-6">
        <Button
          className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-[#1e3a8a] text-white hover:bg-[#3b82f6] shadow-lg transition-all rounded-lg border border-transparent hidden"
          onClick={() => navigate('/ordenes-detalle')}
        >
          Tutoriales
        </Button>

        <Button
          className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-[#0f172a] text-white hover:bg-[#1e293b] shadow-lg transition-all rounded-lg border border-blue-400"
          onClick={() => navigate('/gestionar-orden')}
        >
          Gestionar Orden
        </Button>

        <Button
          className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-transparent text-blue-300 hover:text-white hover:bg-[#1e3a8a] border border-blue-300 shadow-lg transition-all rounded-lg hidden"
          onClick={() => navigate('/ordenes-detalle')}
        >
          Estadísticas
        </Button>

        <Button
          className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-gray-700 text-white hover:bg-gray-600 shadow-lg transition-all rounded-lg border border-transparent"
          onClick={() => navigate('/orden-estado-terminado')}
        >
          Ordenes Terminadas
        </Button>
        <Button
        disabled
          className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-gray-700 text-white hover:bg-gray-600 shadow-lg transition-all rounded-lg border border-transparent hidden"
          onClick={() => navigate('/form-realizar-tareas-operarios')}
        >
          Tareas a realizar
        </Button>
        <Button
        disabled
          className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-gray-700 text-white hover:bg-gray-600 shadow-lg transition-all rounded-lg border border-transparent hidden"
          onClick={() => navigate('/lista-tareas-realizadas')}
        >
          Tareas realizadas
        </Button>
        <Button
          className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-[#1e3a8a] text-white hover:bg-[#3b82f6] shadow-lg transition-all rounded-lg border border-transparent"
          onClick={() => navigate('/consulta-stock')}
        >
          Consultar Stock
        </Button>
        {/* Solo visible para rol Manager */}
        {esManager && (
          <Button
            className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-white text-yellow-700 hover:bg-yellow-500 shadow-lg transition-all rounded-lg border border-transparent"
            onClick={() => navigate('/gestion-facturas-estado')}
          >
            Gestión de Facturas
          </Button>
        )}
        {/* Solo visible para rol Manager */}
        {esManager && (
          <Button
            className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-yellow-700 text-white hover:bg-yellow-600 shadow-lg transition-all rounded-lg border border-transparent hidden"
            onClick={() => navigate('/gestion-imagenes')}
          >
            Gestión de Imágenes
          </Button>
        )}
        {esManager && (
          <Button
            className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-yellow-700 text-white hover:bg-yellow-600 shadow-lg transition-all rounded-lg border border-transparent hidden"
            onClick={() => navigate('/form-asignar-tareas')}
          >
            Gestión de Tareas
          </Button>
        )}
      </div>
    </div>
  );
}
