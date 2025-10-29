import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import TareasUni from './pages/TareasUni.jsx';

// Protege rutas privadas
function PrivateRoute({ children }){
  const isAuth = localStorage.getItem('maye_auth') === 'true';
  const loc = useLocation();
  return isAuth ? children : <Navigate to="/login" state={{ from: loc }} replace />;
}

// Redirección inteligente (inicio y 404)
function SmartRedirect(){
  const isAuth = localStorage.getItem('maye_auth') === 'true';
  return <Navigate to={isAuth ? '/home' : '/login'} replace />;
}

export default function App(){
  return (
    <Routes>
      {/* raíz: manda a /home si ya inició sesión, de lo contrario a /login */}
      <Route path="/" element={<SmartRedirect />} />

      {/* públicas */}
      <Route path="/login" element={<Login />} />

      {/* privadas */}
      <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
      <Route path="/tareas" element={<PrivateRoute><TareasUni /></PrivateRoute>} />

      {/* cualquier otra ruta */}
      <Route path="*" element={<SmartRedirect />} />
    </Routes>
  );
}
