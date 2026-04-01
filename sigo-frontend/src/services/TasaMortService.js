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

const API_URL = `${process.env.REACT_APP_API_URL}/api/TasasMortalidad`;

class TasaMortService {
  constructor(token) {
    this.token = token;
  }

  getAllTasasMort() {
    return axios.get(API_URL, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }

  getTasaMortById(id) {
    return axios.get(`${API_URL}/id/${id}`, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }

  getTasaMortByCie10(cie10) {    
    return axios.get(`${API_URL}/cie10/${cie10}`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
      }
    });
  }

  updateTasaMort(id, updatedTicket) {
    return axios.put(`${API_URL}/id/${id}`, updatedTicket, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }

}


export default TasaMortService;