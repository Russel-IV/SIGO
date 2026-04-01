import axios from 'axios';

// Configura un interceptor para solicitudes
axios.interceptors.request.use(
  config => {
    // Se asume que se pasa el token desde el componente o contexto
    const token = config.headers.Authorization?.split(' ')[1];
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);
  
// Configura un interceptor para respuestas
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      console.log('Unauthorized! Please log in again.');
    }
    return Promise.reject(error);
  }
);
  
const API_URL = `${process.env.REACT_APP_API_URL}/api/export`;

class ExportService {
  constructor(token) {
    this.token = token;
  }


  //Descargar pacientes
  async ExportarPacientes(){
    try {
      const response = await axios.get(`${API_URL}/pacientes/csv`, {
        responseType: 'blob',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      return response;

    } catch (error) {
        console.error('Error descargando Pacientes.csv:', error);
        throw error;
      }
  }

  //Descargar solicitudes
  async ExportarSolicitudes(fechaInicial, fechaFinal){
    try {
      const response = await axios.get(`${API_URL}/solicitudes/csv/${fechaInicial}/${fechaFinal}`, {
        responseType: 'blob',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      return response;

    } catch (error) {
      console.error('Error descargando Solicitudes.csv:', error);
      throw error;
    }
  }

  //Descargar tickets
  async ExportarTickets(fechaInicial, fechaFinal){
    try {
      const response = await axios.get(`${API_URL}/tickets/csv/${fechaInicial}/${fechaFinal}`, {
        responseType: 'blob',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      return response;

    } catch (error) {
      console.error('Error descargando Tickets.csv:', error);
      throw error;
      }
  }
}

  export default ExportService;