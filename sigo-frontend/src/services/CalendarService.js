import axios from 'axios';

// Configura un interceptor para solicitudes
axios.interceptors.request.use(
    config => {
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

const API_URL = `${process.env.REACT_APP_API_URL}/api/calendar`;

class CalendarService {
    constructor(token) {
        this.token = token;
    }

    // Método para obtener todas los eventos
    getAllCalendars() {
        return axios.get(API_URL, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    // Método para obtener eventos por rutTratante
    getCalendarsByRut(rutTratante) {
        return axios.get(`${API_URL}/${rutTratante}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }
    // Método para guardar un nuevo eventos
    saveCalendar(calendar) {
        return axios.post(API_URL, calendar, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }
        });
    }

    // Método para actualizar un evento por id
    updateCalendar(id, updatedCalendar) {
        return axios.put(`${API_URL}/${id}`, updatedCalendar, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }
        });
    }

    // Método para eliminar un evento por id
    deleteCalendarById(id) {
        return axios.delete(`${API_URL}/${id}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    // Método para eliminar eventos por rutPaciente
    deleteCalendarsByRut(rut) {
        return axios.delete(`${API_URL}/rut/${rut}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    // NUEVO: Método para obtener eventos de los últimos n días por rutPaciente
    getCalendarsByRutAndDays(rut, days = 30) {  // 30 días por defecto si no se especifica
        return axios.get(`${API_URL}/lastDays/${rut}?days=${days}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    // NUEVO: Método para obtener eventos próximos dentro de 3 días asociados a un rutTratante
    getUpcomingEvents(rutTratante) {
        return axios.get(`${API_URL}/upcoming/${rutTratante}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

}

export default CalendarService;
