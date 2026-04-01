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

const API_URL = `${process.env.REACT_APP_API_URL}/api/users`;

class UserService {
    constructor(token) {
        this.token = token;
    }

    getAllUsers() {
        return axios.get(API_URL, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    // Obtener médicos
    getMedicos() {
        return axios.get(`${API_URL}/medicos`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }

    deleteUser(id) {
        return axios.delete(`${API_URL}/${id}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }   
    
    updateUser(id, user) {
        return axios.put(`${API_URL}/${id}`, user, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }
        });
    }

}

export default UserService;