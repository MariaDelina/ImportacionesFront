
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';

export default function PedidoActions() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] px-4 py-10 sm:px-6 md:px-12 lg:px-20">
      {/* Título y descripción */}
      <div className="mb-14 text-center">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-semibold text-white drop-shadow-md tracking-wide">
          Gestión de Pedido
        </h2>
        <p className="mt-3 text-blue-200 text-base sm:text-lg opacity-80">
          Elegí una acción para continuar
        </p>
      </div>

      {/* Botones */}
      <div className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg grid grid-cols-1 gap-8">
        <Button
          className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-[#1e3a8a] text-white hover:bg-[#3b82f6] transition-all shadow-lg rounded-lg"
          onClick={() => navigate('/sacar-pedido')}
        >
          Sacar pedido
        </Button>

        <Button
          className="w-full py-4 sm:py-5 text-base sm:text-lg font-semibold bg-[#059669] text-white hover:bg-[#10b981] transition-all shadow-lg rounded-lg"
          onClick={() => navigate('/empacar-pedido')}
        >
          Empacar pedido
        </Button>
      </div>
    </div>
  );
}
