// src/App.js
import React, { Suspense, lazy } from 'react';
import { Link, Route, BrowserRouter as Router, Routes, useLocation } from "react-router-dom";
import './App.css';
import AdminRoute from './auth/AdminRoute';
import { AuthProvider } from './auth/AuthContext';
import PrivateRoute from './auth/PrivateRoute';
import AppNavbar from './common/AppNavbar';
import PaginaSintomas from './Components/admin/Sintomas';
import ComitesPacientes from './Components/comites/ComitesPacientes';
import PacientesCriticos from './Components/estadisticas/PacientesCriticos'; // Importación directa de PacientesCriticos
import Notification from './Components/Notification';

// Mantenemos el lazy loading para los otros componentes
const LoginPage = lazy(() => import('./auth/LoginPage'));
const FichasPacientes = lazy(() => import('./Components/pacientes/FichasPacientes'));
const AdminPage = lazy(() => import('./Components/admin/AdminPage'));
const Subsistemas = lazy(() => import('./Components/admin/Subsistemas'));
const UserProfile = lazy(() => import('./Components/pacientes/PerfilPaciente'));
const ChartsPlaceHolder = lazy(() => import('./Components/estadisticas/ChartsPlaceHolder'));
const TicketDetail = lazy(() => import('./Components/comites/TicketDetail'));
const SolicitudesPacientes = lazy(() => import('./Components/solicitudes/SolicitudesPacientes'));
const PerfilSolicitud = lazy(() => import('./Components/solicitudes/PerfilSolicitud'));
const EditarSolicitud = lazy(() => import('./Components/solicitudes/EditarSolicitud'));
const InicioPage = lazy(() => import('./Components/inicio/InicioPage'));
const PublicPage = lazy(() => import('./Components/invitado/PublicPage'));
const Test = lazy(() => import('./Components/invitado/TestModal'));
const Calendar = lazy(() => import('./Components/Calendar'));

function App() {
  return (
    <AuthProvider>
      <Router>
        <Notification />
        <Suspense fallback={<div>Loading...</div>}>
          <AppContent />
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

function AppContent() {
  const location = useLocation();
  // Condición para no mostrar el Navbar en la ruta de login
  const hideNavbar = location.pathname === '/login';

  return (
    <div className="App">
      {!hideNavbar && <AppNavbar />}
      <Routes>
        
        <Route path='/public' element={<PublicPage />} />
        <Route path="/test" element={<Test />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute element={InicioPage} />} />
        <Route path="fichas" element={<PrivateRoute element={FichasPacientes} />} />
        <Route path="profile" element={<PrivateRoute element={UserProfile} />} />
        <Route path="comites" element={<PrivateRoute element={ComitesPacientes} />} />
        <Route path="solicitudes" element={<PrivateRoute element={SolicitudesPacientes} />} />
        <Route path="solicitud/:rut/:id" element={<PrivateRoute element={PerfilSolicitud} />} />
        <Route path="editarsolicitud/:id" element={<PrivateRoute element={EditarSolicitud} />} />
        <Route path="tickets/:rut/:id" element={<PrivateRoute element={TicketDetail} />} />
        <Route path="calendar" element={<PrivateRoute element={Calendar} />} />
        {/* Nueva ruta para Administracion que solo ADMIN puede acceder */}
        <Route path="criticos" element={<AdminRoute element={PacientesCriticos} />} />
        <Route path="graficas" element={<AdminRoute element={ChartsPlaceHolder} />} />
        <Route path="administracion" element={<AdminRoute element={AdminPage} />} />
        <Route path="subsistemas" element={<AdminRoute element={Subsistemas} />} />
        <Route path="sintomas" element={<AdminRoute element={PaginaSintomas} />} />
        <Route path="*" element={<NoMatch />} />
      </Routes>
    </div>
  );
}

function NoMatch() {
  return (
    <div>
      <h2>No hay nada por aquí...</h2>
      <p>
        <Link to="/">Volver al inicio.</Link>
      </p>
    </div>
  );
}

export default App;
