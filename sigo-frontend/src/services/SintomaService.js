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

// Modificar luego para que sea la del backend
const API_URL = `${process.env.REACT_APP_API_URL}/api/sintomas`;


/* Este servicio es solamente modificar la colección de sí­ntomas */

class SintomaService {
    constructor(token) {
        this.token = token;
    }



    // Metodo para obtener todos los sí­ntomas
    async getAllSintomas() {
        return  await axios.get(API_URL, {
            headers: {
              Authorization: `Bearer ${this.token}`
            }
          });
    }

    // Metodo para agregar un nuevo sí­ntoma
    postSintoma(sintoma){
        console.log(sintoma);
        return axios.post(API_URL, sintoma, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }

    // Metodo para eliminar un sí­ntoma
    deleteSintoma(id_sintoma){
        return axios.delete(`${API_URL}/${id_sintoma}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }
}
export default SintomaService;