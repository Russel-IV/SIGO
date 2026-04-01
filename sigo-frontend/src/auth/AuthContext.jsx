import React, { createContext, useState, useContext } from 'react';

// Crear el contexto de autenticación
const AuthContext = createContext();

// Proveedor de autenticación
export const AuthProvider = ({ children }) => {
  // Inicializar el estado del token con el valor de localStorage
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [role, setRole] = useState(() => localStorage.getItem('role'));
  const [userName, setUserName] = useState(() => localStorage.getItem('username'));
  const [rutTratante, setRutTratante] = useState(() => localStorage.getItem('rutTratante'));

  // Parsear la lista de pacientes asignados
  const [pacientesAsignados, setPacientesAsignados] = useState(() => {
    const storedData = localStorage.getItem('pacientesAsignados');
    return storedData ? JSON.parse(storedData) : [];  // Aseguramos un array.
  });

  // Función para guardar el token en el estado y en localStorage
  const saveUserData = (userData) => {
    localStorage.setItem('token', userData.token);
    localStorage.setItem('role', userData.user.role);
    localStorage.setItem('username', userData.user.username);
    localStorage.setItem('rutTratante', userData.user.rut);
    // Guardamos los pacientes como JSON string
    localStorage.setItem('pacientesAsignados', JSON.stringify(userData.user.pacientesAsignados));

    setToken(userData?.token);
    setRole(userData?.user?.role);
    setUserName(userData?.user?.username);
    setRutTratante(userData?.user?.rut);
    // Aseguramos que pacientesAsignados sea un array válido
    setPacientesAsignados(userData?.user?.pacientesAsignados || []);
    
  };

  // Función para cerrar sesión, eliminando el token de localStorage y el estado
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('username');
    localStorage.removeItem('pacientesAsignados');
    localStorage.removeItem('rutTratante');
    setToken(null);
    setRole(null);
    setUserName(null);
    setPacientesAsignados([]);
    setRutTratante(null);
  };

  // Proveer el token y las funciones de autenticación a los componentes hijos
  return (
    <AuthContext.Provider value={{ role, token, userName , pacientesAsignados, rutTratante, saveUserData, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para usar el contexto de autenticación
export const useAuth = () => {
  return useContext(AuthContext);
};


// **Exportar AuthContext para pruebas**
export {AuthContext};
