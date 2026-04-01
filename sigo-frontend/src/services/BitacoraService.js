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

const API_URL = `${process.env.REACT_APP_API_URL}/api/bitacoras`;

class BitacoraService {
    constructor(token) {
        this.token = token;
    }

    // Método para obtener todas las bitácoras
    getAllBitacoras() {
        return axios.get(API_URL, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    // Método para obtener bitácoras por rutPaciente
    getBitacorasByRut(rut) {
        return axios.get(`${API_URL}/${rut}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }
    // Método para guardar una nueva bitácora
    saveBitacora(bitacora) {
        return axios.post(API_URL, bitacora, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }
        });
    }

    // Método para actualizar una bitácora por id
    updateBitacora(id, updatedBitacora) {
        return axios.put(`${API_URL}/${id}`, updatedBitacora, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }
        });
    }

    // Método para eliminar una bitácora por id
    deleteBitacoraById(id) {
        return axios.delete(`${API_URL}/${id}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    // Método para eliminar bitácoras por rutPaciente
    deleteBitacorasByRut(rut) {
        return axios.delete(`${API_URL}/rut/${rut}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    // NUEVO: Método para obtener bitácoras de los últimos n días por rutPaciente
    getBitacorasByRutAndDays(rut, days = 30) {  // 30 días por defecto si no se especifica
        return axios.get(`${API_URL}/lastDays/${rut}?days=${days}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

}

export default BitacoraService;
