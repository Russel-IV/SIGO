import axios from 'axios'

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

const API_URL = `${process.env.REACT_APP_API_URL}/api/imgConfig`; // Cambiar luego por la url del backend

/* La estructura de la colección 'settings' será la siguiente
{
    rutaEndpoint: '',
    rutaExamenes: '',
    identificadorID: '',
    enlaceDescarga: ''
}
*/

class SistemaImg{
    constructor(token) {
        this.token = token;
    }
    // Configuración de rutas
    async changeEndPoint(new_endpoint){
        return await axios.post(`${API_URL}`,{"rutaEndpoint": new_endpoint}, {
            headers: {
              Authorization: `Bearer ${this.token}`
            }
          } );
    }
    async changeRutaExamenes(new_endpoint){
        return await axios.post(`${API_URL}`,{"rutaExamenes": new_endpoint}, {
            headers: {
              Authorization: `Bearer ${this.token}`
            }
          });
    }
    async changeIdentificadorID(new_endpoint){
        return await axios.post(`${API_URL}`,{"identificadorID": new_endpoint}, {
            headers: {
              Authorization: `Bearer ${this.token}`
            }
          });
    }
    async changeEnlaceDescarga(new_endpoint){
        return await axios.post(`${API_URL}`,{"enlaceDescarga": new_endpoint}, {
            headers: {
              Authorization: `Bearer ${this.token}`
            }
          });
    }
    
    async getRutas(){
        //Retorna toda la data
        return (await axios.get(API_URL, {
            headers: {
              Authorization: `Bearer ${this.token}`
            }
          })).data;
    }

    // La data debe estar en formato JSON
    async getExamenes(endpoint, rutaExamenes, rut){
        const url = endpoint;
        const parts = url.split('/'); // Divide la URL en partes usando '/' como separador
        parts.pop(); // Elimina el último elemento ('{rut}')
        const newUrl = parts.join('/'); // Une las partes nuevamente en una URL: salida: 'https://endpoint/rut'
        const data = (await axios.get(`${newUrl}/${rut}`)).data;


        if (rutaExamenes == ''){
            return data;
        }else{

            let partes = rutaExamenes.split('/');

            // Creamos la variable en la que vamos a guardar el valor 'nombre'
            let nombre = data[partes[0]];
            
            // Nos aseguramos que la data no sea undefined
            if(nombre !== undefined){
                for(let i = 1; i < partes.length; i++){
                    nombre = nombre[partes[i]];
                    if(nombre == undefined){
                        throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta');
                    }
                }
                return nombre;
            }else{
                throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta');
            }

        }
    }


}

export default SistemaImg;