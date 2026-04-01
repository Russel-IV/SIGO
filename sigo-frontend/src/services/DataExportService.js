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
    if (error.response && error.response.status === 403) {
      console.log('Unauthorized! Please log in again.');
    }
    return Promise.reject(error);
  }
);

const API_URL = `${process.env.REACT_APP_API_URL}/api/export/acta-comite`; // Cambia esto según sea necesario

class DataExportService {
  constructor(token) {
    this.token = token;
  }

  // Método para generar el acta del comité
  async generarActaComite(ticketId) {
    try {
      const response = await axios.post(`${API_URL}/${ticketId}`, null, {
        responseType: 'blob', // Espera un Blob como respuesta
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      return response; // Retorna la respuesta para manejarla en el componente
    } catch (error) {
      console.error('Error generando acta del comité:', error);
      throw error; // Lanza el error para que pueda ser manejado en el componente
    }
  }

  // Metodo para generar reporte de estadisticas ges
  async generarReporteEstadisticasGes(year = 2024) {
    try {
      const response = await axios.post(`${API_URL}/estadisticas-pdf?year=${year}`, null, {
        responseType: 'blob',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      return response;
    } catch (error) {
      console.error('Error generando reporte de estadisticas ges:', error);
      throw error;
    }
  }

}

export default DataExportService;
