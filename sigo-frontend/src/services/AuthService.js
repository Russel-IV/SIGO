import axios from 'axios';

const API_URL = `${process.env.REACT_APP_API_URL}/auth`;

const AuthService = {
  login: async (username, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, { username, password });
      return response.data; // Asegúrate de que esta línea devuelve el formato esperado
    } catch (error) {
      console.error('Error en la petición de inicio de sesión:', error);
      throw error; // Re-lanza el error para manejarlo en LoginPage
    }
  },  
  register: async (usuario) => {
    try {
      const response = await axios.post(`${API_URL}/register`, usuario);
      return response.data;
    } catch (error) {
      console.error('Error en la petición de registro:', error);
      throw error;
    }
  }

};

export default AuthService;