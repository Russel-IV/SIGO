import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext'; // Importa el contexto

const PrivateRoute = ({ element: Element, ...rest }) => {
  const { token } = useAuth();

  // Si el usuario está autenticado, renderiza el componente deseado
  if (token) {
    return Element ? <Element {...rest} /> : <Outlet />;
  }

  // Si no está autenticado, redirige a la página de login
  return <Navigate to="/login" />;
};

export default PrivateRoute;

