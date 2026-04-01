import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext'; // Importa el contexto

const AdminRoute = ({ element: Element, ...rest }) => {
  const { token, role } = useAuth();

  // Verificamos si el usuario tiene el rol de ADMIN
  const isAdmin = role === 'ADMIN';
  const isGestor = role === 'GESTOR';

  // Si el usuario está autenticado y es ADMIN, renderiza el componente
  if (token && isAdmin || token && isGestor) {
    return Element ? <Element {...rest} /> : <Outlet />;
  }

  // Si no es ADMIN o no está autenticado, redirige a la página de login o a una página no autorizada
  return <Navigate to="/login" />;
};

export default AdminRoute;
