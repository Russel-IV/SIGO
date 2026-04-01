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

const API_URL = `${process.env.REACT_APP_API_URL}/api/v2/tickets`;

class TicketService {
    constructor(token) {
        this.token = token;
    }

    saveTicket(ticket) {
        return axios.post(API_URL, ticket, { // Enviar el objeto directamente
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }
        });
    }

    // Método para obtener todas las tickets asociadas a un rut
    getTicketsByRut(rut) {
        return axios.get(`${API_URL}/${rut}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    getAllTickets() {
        return axios.get(API_URL, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    getTicketsById(id) {
        return axios.get(`${API_URL}/id/${id}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    updateTicket(id, updatedTicket) {
        return axios.put(`${API_URL}/${id}`, updatedTicket, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }
        });
    }

    // Método para eliminar un ticket utilizando solo el ID
    deleteTicket(id) {
        return axios.delete(`${API_URL}/${id}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    // Metodo para encontrar un ticket por el id de la solicitud
    findTicketByIdSolicitud(solicitudId) {
        return axios.get(`${API_URL}/solicitud/${solicitudId}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    // Método para obtener todas los tickets asociadas a un tratante
    getTicketsByTratante(rut) {
        return axios.get(`${API_URL}/medico/${rut}`, {
        headers: {
            Authorization: `Bearer ${this.token}`
        }
        });
    }

    getTicketsPorUnidad(year=2024){
        return axios.get(`${API_URL}/estadisticas/unidad?year=${year}`, {
          headers: {
            Authorization: `Bearer ${this.token}`
          }
        });
      }

    // Método para obtener tickets próximas dentro de 3 días asociados a un rutTratante
    getUpcomingTickets(rutTratante) {
        return axios.get(`${API_URL}/upcoming/${rutTratante}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }
}


export default TicketService;
