import axios from 'axios';


/* La idea es que este servicio sea el del repositorio de datos demograficos.
Es pues un servicio que consume una API. La logica es simple, uno modifica el
endpoint al que quiere conectarse y especifica las rutas en las que se encuentra
el dato que necesita.

Upadte: esta wea se movera a la DB
 */

const API_URL = `${process.env.REACT_APP_API_URL}/api/globalConfig`; // Cambiar luego por la url del backend

/*La estructura de la colección 'settings' será la siguiente
{settingsDD: {
    endPoint: '',
    rutaNombre: '',
    rutaTelefono: '',
    rutaFecha: '',
    rutaSexo: '',
    rutaCorreo: ''
    },
settingsImg: {
    endPoint: '',
    rutaExamenes: '',
    identificadorID: '',
    enlaceDescarga:''
},
...
}
*/

class SistemaDDService { // Acronimo de Datos Demograficos

    constructor(token) {
        this.token = token;
    }

    // Metodos para configurar las rutas: lo único que hacen es actualizar la DB

    // Función para cambiar el EndPoint
    async changeEndPoint(new_endpoint){
        return await axios.post(`${API_URL}`,{"rutaEndpoint": new_endpoint}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }

    // Función para cambiar la ruta del nombre
    async changeRutaNombre(new_ruta){
        return await axios.post(`${API_URL}`,{"rutaNombre": new_ruta}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }
    async changeRutaSexo(new_ruta){
        return await axios.post(`${API_URL}`,{"rutaSexo": new_ruta}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }
    async changeRutaFechaNacimiento(new_ruta){
        return await axios.post(`${API_URL}`,{"rutaFechaNacimiento": new_ruta}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }
    async changeRutaTelefono(new_ruta){
        return await axios.post(`${API_URL}`,{"rutaTelefono": new_ruta}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }
    async changeRutaCorreo(new_ruta){
        return await axios.post(`${API_URL}`,{"rutaCorreo": new_ruta}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }
    // Funciones para el formato de la fecha y cómo interpretar el sexo de la persona
    async changeFormatoFecha(new_ruta){
        return await axios.post(`${API_URL}`,{"formatoFecha": new_ruta}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }
    async changeMasculino(new_ruta){
        return await axios.post(`${API_URL}`,{"masculinoEqv": new_ruta}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }
    async changeFemenino(new_ruta){
        return await axios.post(`${API_URL}`,{"femeninoEqv": new_ruta}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }

    async changeTipoAutenticacion(new_ruta){
        return await axios.post(`${API_URL}`,{"tipoAutenticacion": new_ruta}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }

    async changeApiKey(new_ruta){
        return await axios.post(`${API_URL}`,{"apiKey": new_ruta}, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }});
    }
    // Hasta aquí! -----------------------------------------

    // Esto es para testear los datos demograficos solamente


    async getRutas(){
        //Retorna toda la data
        return (await axios.get(API_URL, {
            headers: {
                Authorization: `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }})).data;
    }




    // Metodos para extraer la data: no tienen que ver nada con la configuración de la API

    // Función que retorna la colección 'Settings' de la DB
    async getSettings(){
        return await axios.get(API_URL) //Sustituir la por la API del backend
    }

    /* Función que retorna los datos demograficos de un paciente. Para esto se necesita
    el endpoint de los datos de un paciente y el rut del paciente del cual se quiere extraer la data */

    /*
    1 ApiKey
    2 JWT
    3 Sin autenticacion
     */
    async getDatosDemograficos(endpoint, rut, tipoAutenticacion = '3') {

        const url = endpoint;
        const parts = url.split('/'); // Divide la URL en partes usando '/' como separador
        parts.pop(); // Elimina el último elemento ('{rut}')
        const newUrl = parts.join('/'); // Une las partes nuevamente en una URL: salida: 'https://endpoint/rut'

        // Acá distinguimos entre un get con authorización y otro sín (El más básico)
        //PD: estamos retornando la respuesta http entera, no la data como tal.
        if (tipoAutenticacion === '1'){ //Esto es para implementar un sistema de autenticación, aún en desarrollo.
            try{

                // Primero solicitamos el token
                const response = await axios.post(this.api_url, {
                    grant_type: 'client_credentials',
                    client_id: this.username_autentication,
                    client_secret: this.password_autentication
                })
                const accessToken = response.data.access_token;
                console.log('Acess Token:', accessToken);

                // Y luego mandamos la solicitud
                return await axios.get(`${newUrl}/${rut}`, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                });
            } catch (error) {
                console.error('Error al hacer la solicitud con el token', error);
            }
        }else {
            return await axios.get(`${newUrl}/${rut}`);
        }
        
    }

    /* Función para obtener el nombre de una persona.
    Retorna el nombre asociado a la data de la API. Como parametro recibe la data en JSON
    y la ruta en donde esta el campo-nombre */
    async getNombre(data_paciente, ruta_nombre){
        // Guardamos las partes de la ruta en la que está el dato que buscamos
        let partes = ruta_nombre.split('/');

        // Creamos la variable en la que vamos a guardar el valor 'nombre'
        let nombre = data_paciente[partes[0]];
        // Nos aseguramos que la data no sea undefined
        if(nombre !== undefined){
            for(let i = 1; i < partes.length; i++){
                nombre = nombre[partes[i]];
                if(nombre == undefined){
                    throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta nombre');
                }
            }
            return nombre;
        }else{
            throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta nombre');
        }
    }

    async getFechaNacimiento(data_paciente, ruta_nombre){

        // Guardamos las partes de la ruta en la que está el dato que buscamos
        console.log(ruta_nombre);
        let partes = ruta_nombre.split('/');

        // Creamos la variable en la que vamos a guardar el valor 'nombre'
        let nombre = data_paciente[partes[0]];
        // Nos aseguramos que la data no sea undefined
        if(nombre !== undefined){
            for(let i = 1; i < partes.length; i++){
                nombre = nombre[partes[i]];
                if(nombre == undefined){
                    throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta fechanacimiento');
                }
            }
            return nombre;
        }else{
            throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta fechanacimiento');
        }
    }

    async getTelefono(data_paciente, ruta_nombre){

        // Guardamos las partes de la ruta en la que está el dato que buscamos
        let partes = ruta_nombre.split('/');

        // Creamos la variable en la que vamos a guardar el valor 'nombre'
        let nombre = data_paciente[partes[0]];
        // Nos aseguramos que la data no sea undefined
        if(nombre !== undefined){
            for(let i = 1; i < partes.length; i++){
                nombre = nombre[partes[i]];
                if(nombre == undefined){
                    throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta telefono');
                }
            }
            return nombre;
        }else{
            throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta telefono');
        }
    }

    async getCorreo(data_paciente, ruta_nombre){

        // Guardamos las partes de la ruta en la que está el dato que buscamos
        let partes = ruta_nombre.split('/');

        // Creamos la variable en la que vamos a guardar el valor 'nombre'
        let nombre = data_paciente[partes[0]];
        // Nos aseguramos que la data no sea undefined
        if(nombre !== undefined){
            for(let i = 1; i < partes.length; i++){
                nombre = nombre[partes[i]];
                if(nombre == undefined){
                    throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta correo');
                }
            }
            return nombre;
        }else{
            throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta correo');
        }
    }

    async getSexo(data_paciente, ruta_nombre){

        // Guardamos las partes de la ruta en la que está el dato que buscamos
        let partes = ruta_nombre.split('/');

        // Creamos la variable en la que vamos a guardar el valor 'nombre'
        let nombre = data_paciente[partes[0]];
        // Nos aseguramos que la data no sea undefined
        if(nombre !== undefined){
            for(let i = 1; i < partes.length; i++){
                nombre = nombre[partes[i]];
                if(nombre == undefined){
                    throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta sexo');
                }
            }
            return nombre;
        }else{
            throw new Error('El valor al que intentas acceder es indefinido, asegurate de haber escrito bien la ruta sexo');
        }
    }

    // Funciones de testing para Imageneologia: ELIMINAR DESPUÉS

    async getExamenes(endpoint, rut) {

        const url = endpoint;
        const parts = url.split('/'); // Divide la URL en partes usando '/' como separador
        parts.pop(); // Elimina el último elemento ('{rut}')
        const newUrl = parts.join('/'); // Une las partes nuevamente en una URL: salida: 'https://endpoint/rut'

        // Acá distinguimos entre un get con authorización y otro sín (El más básico)
        //PD: estamos retornando la respuesta http entera, no la data como tal.
        if (4>8){ //Esto es para implementar un sistema de autenticación, aún en desarrollo.
            try{

                // Primero solicitamos el token
                const response = await axios.post(this.api_url, {
                    grant_type: 'client_credentials',
                    client_id: this.username_autentication,
                    client_secret: this.password_autentication
                })
                const accessToken = response.data.access_token;
                console.log('Acess Token:', accessToken);

                // Y luego mandamos la solicitud
                return await axios.get(`${newUrl}/${rut}`, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                });
            } catch (error) {
                console.error('Error al hacer la solicitud con el token', error);
            }
        }else {
            return await axios.get(`${newUrl}/${rut}`);
        }
        
    }


    


}

export default SistemaDDService;

