
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login/login";
import Register from "./Register/register";
import './App.css';
import Ordenes from "./Ordenes/ordenes";
import OrdenDetalle from "./Orden-Detalles/orden-detalle-sacado";
import Home from "./Home/home";
import PedidoActions from "./Gestionar-orden/gestionar-orden";
import OrdenesPendientes from "./Sacar-Pedido/sacar-pedido";
import OrdenesEmpacadas from "./Empacar-pedido/empacar-pedido";
import OrdenDetalleEmpaque from "./Orden-Detalles/orden-detalle-empaque";
import OrdenesTerminadas from "./Ordenes-Terminadas/orden-estado-terminado";
import OrdenesTerminadasVista from "./Ordenes-Terminadas/ordenes-terminadas";
import { Toaster } from 'react-hot-toast';
import ProductosGaleria from "./Gestion-imagenes/gestion-imagenes";
import OrdenesFacturacion from "./Gestion-Facturas/gestion-facturas-estado";
import OrdenesTerminadasFacturas from "./Gestion-Facturas/gestion-facturas";
import FormularioCrearTarea from "./Form/form-crear-tareas";
import FinalizarTareaForm from "./Form/form-realizar-tarea-operario";
import ListaTareasEnProceso from "./Form/lista-tareas-operarios";
import StockChecker from "./Consulta-Stock/consulta-stock";

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/ordenes" element={<Ordenes/>} />
        <Route path="/ordenes-detalle/:id" element={<OrdenDetalle/>} />
        <Route path="/ordenes-detalle-empaque/:id" element={<OrdenDetalleEmpaque/>} />
        <Route path="/gestionar-orden" element={<PedidoActions/>} />
        <Route path="/sacar-pedido" element={<OrdenesPendientes/>} />
        <Route path="/empacar-pedido" element={<OrdenesEmpacadas/>} />
        <Route path="/orden-estado-terminado" element={<OrdenesTerminadas/>} />
        <Route path="/gestion-facturas-estado" element={<OrdenesFacturacion/>} />
        <Route path="/orden-terminada/:id" element={<OrdenesTerminadasVista/>} />
        <Route path="/gestion-facturas/:id" element={<OrdenesTerminadasFacturas/>} />
        <Route path="/gestion-imagenes" element={<ProductosGaleria/>} />
        <Route path="/lista-tareas-realizadas" element={<ListaTareasEnProceso />} />
        <Route path="/form-asignar-tareas" element={<FormularioCrearTarea/>} />
        <Route path="/form-realizar-tareas-operarios" element={<FinalizarTareaForm/>} />
        <Route path="/consulta-stock" element={<StockChecker/>} />
        <Route path="/home" element={<Home/>} />
      </Routes>
    </Router>
  );
}

export default App;

