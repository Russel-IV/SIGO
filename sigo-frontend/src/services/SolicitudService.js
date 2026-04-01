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

const API_URL = `${process.env.REACT_APP_API_URL}/api/v3/solicitudes`;

class SolicitudService {
  constructor(token) {
    this.token = token;
  }

  saveSolicitud(solicitud) {
    return axios.post(API_URL, solicitud, { // Enviar el objeto directamente
        headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        }
    });
  }

  getAllSolicitudes() {
    return axios.get(API_URL, {
        headers: {
            Authorization: `Bearer ${this.token}`
        }
    });
  }

  // Método para obtener todas las solicitudes asociadas a un rut
  getSolicitudesByRut(rut) {
    return axios.get(`${API_URL}/${rut}`, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }

  getSolicitudById(id) {
    return axios.get(`${API_URL}/id/${id}`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });
  }

  getSolicitudByTicketId(ticketId) {
    return axios.get(`${API_URL}/tickets/${ticketId}`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });
  }

    // Método para obtener todas los tickets asociadas a un tratante
  getSolicitudesByTratante(rut) {
      return axios.get(`${API_URL}/medico/${rut}`, {
       headers: {
          Authorization: `Bearer ${this.token}`
        }
        });
    }

  updateSolicitud(id, updatedSolicitud) {
    return axios.put(`${API_URL}/${id}`, updatedSolicitud, {
        headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        }
    });
  }

  // Método para eliminar una solicitud utilizando solo el ID
  deleteSolicitud(id) {
    return axios.delete(`${API_URL}/${id}`, {
        headers: {
            Authorization: `Bearer ${this.token}`
        }
    });
  }

  // Método para obtener todas las solicitudes asociadas a un tratante
  getSolicitudesByTratante(rut) {
    return axios.get(`${API_URL}/medico/${rut}`, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }

  // Nuevo método para obtener pacientes por rol
  getSolicitudesPacientesAsignados(rutTratante, pacientesAsignados) {
    // Construimos la URL para la solicitud
    const url = `${API_URL}/medico/${rutTratante}/pacientes`;
    
    return axios.post(url, pacientesAsignados, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });
  }
  // Método para obtener solicitudes próximas dentro de 3 días asociados a un rutTratante
    getUpcomingSolicitudes(rutTratante) {
        return axios.get(`${API_URL}/upcoming/${rutTratante}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

}

export default SolicitudService;
