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

const API_URL = `${process.env.REACT_APP_API_URL}/api/pacientes`;

class PacienteService {
  constructor(token) {
    this.token = token;
  }

  getAllPacientes() {
    return axios.get(API_URL, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }

  getPacienteByRut(rut) {
    return axios.get(`${API_URL}/${rut}`, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }


  updatePacienteEstado(rut, updatedPaciente) {
    return axios.put(`${API_URL}/${rut}`, updatedPaciente, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }

  // Nuevo método para guardar un paciente
  savePaciente(paciente) {
    return axios.post(API_URL, paciente, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });
  }

  // Nuevo método para obtener pacientes por rol
  getPacientesPorRol(rol, ruts) {
    // Construimos la URL para la solicitud
    const url = `${API_URL}/buscar-pacientes?rol=${rol}`;
    
    return axios.post(url, ruts, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });
  }

  // Nuevo método para obtener cantidad de pacientes por etapa
  getPacientesPorEtapa(){
    return axios.get(`${API_URL}/estadisticas/etapa`, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }

  getPacientesPorDiagnostico(ano=2024, diagnostico='C50') {
    return axios.get(`${API_URL}/estadisticas/diagnostico?ano=${ano}&diagnostico=${diagnostico}`, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }

  getDataUltimoAnio(ano=2024) {
    return axios.get(`${API_URL}/data-ultimo-anio?ano=${ano}`, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    });
  }





}



export default PacienteService;