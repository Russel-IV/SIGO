/* Quieres dejar en terminos de variables la conexión a la API
Fijate que no es necesario tener un cliente corriendo, sino solamente tener un botón que modifique las variables*/
import { useEffect, useState } from 'react';
import { FaDatabase } from "react-icons/fa6";
import { useAuth } from '../../auth/AuthContext';
import SistemaDDService from '../../services/SistemaDatosDemograficosService';
import SistemaImg from '../../services/SistemaImageneologiaService';
import SistemaLab from '../../services/SistemaLaboratorioService';
import '../../styles/subsistemas.css';
import '../../styles/texto.css';
function ApiSettings(){
    const { token, role } = useAuth();

    // Estas son las rutas de la API de datos demograficos
    const [apiUrl, setApiUrl] = useState('');
    const [rutaNombre, setRutaNombre] = useState('');
    const [rutaTelefono, setRutaTelefono] = useState('');
    const [rutaSexo, setRutaSexo] = useState('');
    const [rutaFecha, setRutaFecha] = useState('');
    const [rutaCorreo, setRutaCorreo] = useState('');

    const [formatoFecha, setFormatoFecha] = useState('');
    const [masculino, setMasculino] = useState('');
    const [femenino, setFemenino] = useState('');

    // Esto es solo para comprobar q funciona bien
    const [rutPaciente, setRutPaciente] = useState('');

    // Estas son las rutas de la API de Imageneología
    const [endPointImg, setEndPointImg] = useState('')
    const [rutaExamenes, setRutaExamenes] = useState('')
    const [identificadorID, setIdentificadorID] = useState('')
    const [enlaceDescarga, setEnlaceDescarga] = useState('')

    const [inputApiValue, setInputApiValue] = useState('');
    const [inputRutaValue, setInputRutaValue] = useState('');
    const [inputRutPaciente, setInputRutPaciente] = useState('');

    // En data se van a guardar las rutas
    const [settings, setSettings] = useState({
        settings: {rutaEndpoint: '',},
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Estas son las rutas de la API de Laboratorio
    const [endPointLab, setEndPointLab] = useState('')
    const [rutaExamenesLab, setRutaExamenesLab] = useState('')
    const [identificadorIDLab, setIdentificadorIDLab] = useState('')
    const [enlaceDescargaLab, setEnlaceDescargaLab] = useState('')


    // Servidores
    const ApiService = new SistemaDDService(token);
    const sistemaImg = new SistemaImg(token);
    const sistemaLab = new SistemaLab(token);

    // Ultimas modificaciones para autenticacion
    const [opcionAutenticacion, setOpcionAutenticacion] = useState('1');



    // Función para hacer el fetch de los settings
    const fetchSettings = async () => {

        
        try {
            const response = await ApiService.getRutas();
            console.log(response);
            setSettings(response);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
        
    };

    //Para traer los datos
    useEffect(() => {
        fetchSettings();
    }, []);


    // Función para actualizar el valor del input 'api_url'
    function handleChange(event){
        setInputApiValue(event.target.value);
    }

/*
Funciones para solamente modificar los valores del objeto 'ApiService'/Datos Demograficos
 */

    // Función para cambiar el valor de 'api_url' y guardarlo en el estado
    async function changeApi() {
        // Actualizamos el estado de api_url
        await ApiService.changeEndPoint(inputApiValue); //Importante el await para que el fetch traiga los nuevos cambios
        fetchSettings();
        setInputApiValue('');
    }
    // Función para cambiar el valor de 'ruta_nombre' y guardarlo en el objeto 'ApiService'
    async function changeNombre() {
        // Actualizamos el estado de ruta_nombre del servicio
        await ApiService.changeRutaNombre(rutaNombre);
        fetchSettings();
        setRutaNombre('');
    }
    // Función para cambiar el valor de 'ruta_sexo' y guardarlo en el objeto 'ApiService'
    async function changeSexo() {
        await ApiService.changeRutaSexo(rutaSexo);
        fetchSettings();
        setRutaSexo('');
    }
    async function changeTelefono() {
        await ApiService.changeRutaTelefono(rutaTelefono);
        fetchSettings();
        setRutaTelefono('');
    }
    async function changeFecha() {
        await ApiService.changeRutaFechaNacimiento(rutaFecha);
        fetchSettings();
        setRutaFecha('');
    }
    async function changeCorreo() {
        await ApiService.changeRutaCorreo(rutaCorreo);
        fetchSettings();
        setRutaCorreo('');
    }

    // Funciones para el formato de la fecha y cómo interpretar el sexo de la persona
    async function changeFormatoFecha(){
        await ApiService.changeFormatoFecha(formatoFecha);
        fetchSettings();
        setFormatoFecha('');

    }
    async function changeMasculino(){
        await ApiService.changeMasculino(masculino);
        fetchSettings();
        setMasculino('');

    }
    async function changeFemenino(){
        await ApiService.changeFemenino(femenino);
        fetchSettings();
        setFemenino('');

    }

 
    // Función para cambiar 
/* !!!!!!!!!!! hasta acá */



    // Funcion para obtener de un paciente una vez configurada las rutas; solo para testing
    async function getData() {
        /* Super importante
        Si intento acceder directamente a la propiedad .data en 'respuesta_aux', se intentara acceder a 
        un valor antes de que la promesa se resuelva completamente, lo que generará un error.
        */

        let nombre = '';
        let fechaNacimiento = '';
        let telefono = '';
        let correo = '';
        let sexo = '';

        try {
            let respuesta_aux = await ApiService.getDatosDemograficos(settings.rutaEndpoint, rutPaciente);
            let respuesta = respuesta_aux.data;
            
            // Ejecuta todas las promesas en paralelo
            const [nombreRes, fechaNacimientoRes, correoRes, telefonoRes, sexoRes] = await Promise.allSettled([
                ApiService.getNombre(respuesta, settings.rutaNombre),
                ApiService.getFechaNacimiento(respuesta, settings.rutaFechaNacimiento),
                ApiService.getCorreo(respuesta, settings.rutaCorreo),
                ApiService.getTelefono(respuesta, settings.rutaTelefono),
                ApiService.getSexo(respuesta, settings.rutaSexo)
            ]);
        
            // Procesa los resultados de cada promesa
            if (nombreRes.status === 'fulfilled') {
                nombre = nombreRes.value;
            } else {
                console.log('Error obteniendo nombre:', nombreRes.reason);
            }
        
            if (fechaNacimientoRes.status === 'fulfilled') {
                fechaNacimiento = fechaNacimientoRes.value;
            } else {
                console.log('Error obteniendo fecha de nacimiento:', fechaNacimientoRes.reason);
            }
        
            if (correoRes.status === 'fulfilled') {
                correo = correoRes.value;
            } else {
                console.log('Error obteniendo correo:', correoRes.reason);
            }
        
            if (telefonoRes.status === 'fulfilled') {
                telefono = telefonoRes.value;
            } else {
                console.log('Error obteniendo teléfono:', telefonoRes.reason);
            }
        
            if (sexoRes.status === 'fulfilled') {
                sexo = sexoRes.value;
            } else {
                console.log('Error obteniendo sexo:', sexoRes.reason);
            }
            
        } catch (error) {
            console.log('Error en la obtención de datos demográficos:', error);
        }

    

        console.log('nombre: ',nombre, 'fechaNacimiento: ', fechaNacimiento, 'Sexo: ', sexo, 'Correo: ', correo, 'Telefono: ', telefono);
    
    }

    // Funciones relacionadas a imageneología
    async function changeEndPointImg(params) {
        await sistemaImg.changeEndPoint(endPointImg);
        setEndPointImg('');
    }
    async function changeExamenes(params) {
        await sistemaImg.changeRutaExamenes(rutaExamenes);
        setRutaExamenes('');
    }
    async function changeIdentificadorID(params) {
        await sistemaImg.changeIdentificadorID(identificadorID);
        setIdentificadorID('');
    }
    async function changeEnlaceDescarga(params) {
        await sistemaImg.changeEnlaceDescarga(enlaceDescarga);
        setEnlaceDescarga('')
    }

    // Funciones relacionadas a Laboratorio
    async function changeEndPointLab(params) {
        await sistemaLab.changeEndPoint(endPointLab);
        setEndPointLab('');
    }
    async function changeExamenesLab(params) {
        await sistemaLab.changeRutaExamenes(rutaExamenesLab);
        setRutaExamenesLab('');
    }
    async function changeIdentificadorIDLab(params) {
        await sistemaLab.changeIdentificadorID(identificadorIDLab);
        setIdentificadorIDLab('');
    }
    async function changeEnlaceDescargaLab(params) {
        await sistemaLab.changeEnlaceDescarga(enlaceDescargaLab);
        setEnlaceDescargaLab('')
    }


/* Solo modifica esto pato?)*/
    if (loading) return <p>Cargando...</p>;
    if (error) return <p>Error: {error}</p>;

    return (
        <div className="container mt-5">
            <h2 className="txt-title" style={{ color: '#3484D9' }}>
           <FaDatabase  className="me-2" />Configuración de la API</h2>
            <p className="lead text-center">
                Conecta SIGO con el servidor que contiene los datos demográficos de los pacientes.
            </p>
            <h4 className="mb-4 text-center fw-bold" style={{ color: '#3484D9' }}>API de datos demográficos</h4>

            {/* Sección Configuración del EndPoint */}
            <div className="accordion mb-4" id="apiSettingsAccordion">
                <div className="accordion-item">
                    <h2 className="accordion-header" id="headingOne">
                        <button className="accordion-button collapsed section-title" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne" aria-expanded="false" aria-controls="collapseOne">
                            Configuración del EndPoint
                        </button>
                    </h2>
                    <div id="collapseOne" className="accordion-collapse collapse" aria-labelledby="headingOne" data-bs-parent="#apiSettingsAccordion">
                        <div className="accordion-body">
                            <div className="mb-3 d-flex">
                                <input
                                    type="text"
                                    id='api_url'
                                    className="form-control form-control-sm"
                                    value={inputApiValue}
                                    onChange={handleChange}
                                    placeholder="Escribe la URL de la API..."
                                />
                                <button className="btn btn-primary ms-3" onClick={changeApi}>Cambiar API</button>
                            </div>
                            {settings.rutaEndpoint !== '' ? (<p className="mt-3" > URL actual: {settings.rutaEndpoint}</p>) : (<p className="mt-3"> Actualmente no hay una ruta </p>)}
                        </div>
                    </div>
                </div>
            </div>

            {/* Sección Configuración de las Rutas */}
            <div className="accordion mb-4" id="apiSettingsAccordion">
                <div className="accordion-item">
                    <h2 className="accordion-header" id="headingTwo">
                        <button className="accordion-button collapsed section-title" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo" aria-expanded="false" aria-controls="collapseTwo">
                            Configuración de las Rutas
                        </button>
                    </h2>
                    <div id="collapseTwo" className="accordion-collapse collapse" aria-labelledby="headingTwo" data-bs-parent="#apiSettingsAccordion">
                        <div className="accordion-body">
                            <div className="mb-3 d-flex">
                                <input
                                    type="text"
                                    id='ruta_nombre'
                                    className="form-control form-control-sm"
                                    value={rutaNombre}
                                    onChange={(e) => setRutaNombre(e.target.value)}
                                    placeholder="Escribe la ruta del nombre del paciente..."
                                />
                                <button className="btn btn-success ms-3" onClick={changeNombre}>Guardar Ruta</button>
                            </div>
                            <div className="mb-3 d-flex">
                                <input
                                    type="text"
                                    id='ruta_sexo'
                                    className="form-control form-control-sm"
                                    value={rutaSexo}
                                    onChange={(e) => setRutaSexo(e.target.value)}
                                    placeholder="Escribe la ruta del sexo del paciente..."
                                />
                                <button className="btn btn-success ms-3" onClick={changeSexo}>Guardar Ruta</button>
                            </div>
                            <div className="mb-3 d-flex">
                                <input
                                    type="text"
                                    id='ruta_telefono'
                                    className="form-control form-control-sm"
                                    value={rutaTelefono}
                                    onChange={(e) => setRutaTelefono(e.target.value)}
                                    placeholder="Escribe la ruta del teléfono del paciente..."
                                />
                                <button className="btn btn-success ms-3" onClick={changeTelefono}>Guardar Ruta</button>
                            </div>
                            <div className="mb-3 d-flex">
                                <input
                                    type="text"
                                    id='ruta_fecha'
                                    className="form-control form-control-sm"
                                    value={rutaFecha}
                                    onChange={(e) => setRutaFecha(e.target.value)}
                                    placeholder="Escribe la ruta de la fecha de nacimiento del paciente..."
                                />
                                <button className="btn btn-success ms-3" onClick={changeFecha}>Guardar Ruta</button>
                            </div>
                            <div className="mb-3 d-flex">
                                <input
                                    type="text"
                                    id='ruta_correo'
                                    className="form-control form-control-sm"
                                    value={rutaCorreo}
                                    onChange={(e) => setRutaCorreo(e.target.value)}
                                    placeholder="Escribe la ruta del correo del paciente..."
                                />
                                <button className="btn btn-success ms-3" onClick={changeCorreo}>Guardar Ruta</button>
                            </div>
                            {/*Ajustes de Formato de Fecha e interpretación de sexo */}
                            <div className="mb-3 d-flex">
                                <input
                                    type="text"
                                    id='formato_fecha'
                                    className="form-control form-control-sm"
                                    value={formatoFecha}
                                    onChange={(e) => setFormatoFecha(e.target.value)}
                                    placeholder="Escriba el formato en el que está la fecha en su repositorio ej: DD/MM/YYYY"
                                />
                                <button className="btn btn-success ms-3" onClick={changeFormatoFecha}>Guardar Valor</button>
                            </div>
                            <div className="mb-3 d-flex">
                                <input
                                    type="text"
                                    id='formato_fecha'
                                    className="form-control form-control-sm"
                                    value={masculino}
                                    onChange={(e) => setMasculino(e.target.value)}
                                    placeholder="Escriba el formato del sexo masculino"
                                />
                                <button className="btn btn-success ms-3" onClick={changeMasculino}>Guardar Valor</button>
                            </div>
                            <div className="mb-3 d-flex">
                                <input
                                    type="text"
                                    id='formato_fecha'
                                    className="form-control form-control-sm"
                                    value={femenino}
                                    onChange={(e) => setFemenino(e.target.value)}
                                    placeholder="Escriba el formato del sexo femenino"
                                />
                                <button className="btn btn-success ms-3" onClick={changeFemenino}>Guardar Valor</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sección Buscar Paciente */}
            <div className="accordion mb-4" id="apiSettingsAccordion">
                <div className="accordion-item">
                    <h2 className="accordion-header" id="headingThree">
                        <button className="accordion-button collapsed section-title" type="button" data-bs-toggle="collapse" data-bs-target="#collapseThree" aria-expanded="false" aria-controls="collapseThree">
                            Buscar Paciente
                        </button>
                    </h2>
                    <div id="collapseThree" className="accordion-collapse collapse" aria-labelledby="headingThree" data-bs-parent="#apiSettingsAccordion">
                        <div className="accordion-body">
                            <div className="mb-3 d-flex">
                                <input
                                    type="text"
                                    id='rut_paciente'
                                    className="form-control form-control-sm"
                                    value={rutPaciente}
                                    onChange={(e) => setRutPaciente(e.target.value)}
                                    placeholder="Escribe el RUT del paciente..."
                                />
                                <button className="btn btn-success ms-3" onClick={getData}>Obtener Datos</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


        {/* Sección para configurar la autenticación */}
        <div>
            <p>Selecciona el tipo de autenticación</p>
            <button onClick={() => { setOpcionAutenticacion('1')} }>ApiKey</button>
            <button onClick={() => { setOpcionAutenticacion('2')} }>JWT</button>
            <button onClick={() => { setOpcionAutenticacion('3')} }>SinAutenticacion</button>
            {opcionAutenticacion === '1' && (
                <input
                    placeholder='Ingresa la ApiKey'

                />
            )}
        </div>



        <h4 className="mb-4 text-center fw-bold" style={{ color: '#3484D9' }}>API de imagenologia</h4>   
    <div className="accordion mb-4" id="imagenologiaAccordion">
    {/* Acordeón para Configuración de Imageneología */}
    <div className="accordion-item">
        <h2 className="accordion-header" id="headingImg">
            <button className="accordion-button collapsed section-title" type="button" data-bs-toggle="collapse" data-bs-target="#collapseImg" aria-expanded="false" aria-controls="collapseImg">
                Configuración del EndPoint
            </button>
        </h2>
        <div id="collapseImg" className="accordion-collapse collapse" aria-labelledby="headingImg" data-bs-parent="#imagenologiaAccordion">
            <div className="accordion-body">
                <div className="mb-3 d-flex">
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        value={endPointImg}
                        onChange={(e) => setEndPointImg(e.target.value)}
                        placeholder="Escribe el endpoint de Imageneología"
                    />
                    <button className="btn btn-success ms-3" onClick={changeEndPointImg}>Guardar Ruta</button>
                </div>
            </div>
        </div>
    </div>

   <div className="accordion mb-4" id="imagenologiaAccordion">
    {/* Acordeón para Configuración de Rutas */}
    <div className="accordion-item">
        <h2 className="accordion-header" id="headingRutas">
            <button className="accordion-button collapsed section-title" type="button" data-bs-toggle="collapse" data-bs-target="#collapseRutas" aria-expanded="false" aria-controls="collapseRutas">
                Configuración de Rutas
            </button>
        </h2>
        <div id="collapseRutas" className="accordion-collapse collapse" aria-labelledby="headingRutas" data-bs-parent="#imagenologiaAccordion">
            <div className="accordion-body">
                {/* Ruta de Exámenes */}
                <div className="mb-3 d-flex">
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        value={rutaExamenes}
                        onChange={(e) => setRutaExamenes(e.target.value)}
                        placeholder="Escribe la ruta de Exámenes"
                    />
                    <button className="btn btn-success ms-3" onClick={changeExamenes}>Guardar Ruta</button>
                </div>

                {/* Ruta de ID del examen */}
                <div className="mb-3 d-flex">
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        value={identificadorID}
                        onChange={(e) => setIdentificadorID(e.target.value)}
                        placeholder="Escribe la ruta del ID"
                    />
                    <button className="btn btn-success ms-3" onClick={changeIdentificadorID}>Guardar Ruta</button>
                </div>

                {/* Ruta del enlace de descarga */}
                <div className="mb-3 d-flex">
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        value={enlaceDescarga}
                        onChange={(e) => setEnlaceDescarga(e.target.value)}
                        placeholder="Escribe la ruta del enlace de descarga"
                    />
                    <button className="btn btn-success ms-3" onClick={changeEnlaceDescarga}>Guardar Ruta</button>
                </div>
            </div>
        </div>
    </div>

</div>

</div>



<h4 className="mb-4 text-center fw-bold" style={{ color: '#3484D9' }}>API de Laboratorio</h4>   
            <div className="accordion mb-4" id="imagenologiaAccordion">
    {/* Acordeón para Configuración de Laboratorio */}
    <div className="accordion-item">
        <h2 className="accordion-header" id="headingImg">
            <button className="accordion-button collapsed section-title" type="button" data-bs-toggle="collapse" data-bs-target="#collapseImg" aria-expanded="false" aria-controls="collapseImg">
                Configuración del EndPoint
            </button>
        </h2>
        <div id="collapseImg" className="accordion-collapse collapse" aria-labelledby="headingImg" data-bs-parent="#imagenologiaAccordion">
            <div className="accordion-body">
                <div className="mb-3 d-flex">
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        value={endPointLab}
                        onChange={(e) => setEndPointLab(e.target.value)}
                        placeholder="Escribe el endpoint de Imageneología"
                    />
                    <button className="btn btn-success ms-3" onClick={changeEndPointLab}>Guardar Ruta</button>
                </div>
            </div>
        </div>
    </div>

   <div className="accordion mb-4" id="imagenologiaAccordion">
    {/* Acordeón para Configuración de Rutas */}
    <div className="accordion-item">
        <h2 className="accordion-header" id="headingRutas">
            <button className="accordion-button collapsed section-title" type="button" data-bs-toggle="collapse" data-bs-target="#collapseRutas" aria-expanded="false" aria-controls="collapseRutas">
                Configuración de Rutas
            </button>
        </h2>
        <div id="collapseRutas" className="accordion-collapse collapse" aria-labelledby="headingRutas" data-bs-parent="#imagenologiaAccordion">
            <div className="accordion-body">
                {/* Ruta de Exámenes */}
                <div className="mb-3 d-flex">
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        value={rutaExamenesLab}
                        onChange={(e) => setRutaExamenesLab(e.target.value)}
                        placeholder="Escribe la ruta de Exámenes"
                    />
                    <button className="btn btn-success ms-3" onClick={changeExamenesLab}>Guardar Ruta</button>
                </div>

                {/* Ruta de ID del examen */}
                <div className="mb-3 d-flex">
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        value={identificadorIDLab}
                        onChange={(e) => setIdentificadorIDLab(e.target.value)}
                        placeholder="Escribe la ruta del ID"
                    />
                    <button className="btn btn-success ms-3" onClick={changeIdentificadorIDLab}>Guardar Ruta</button>
                </div>

                {/* Ruta del enlace de descarga */}
                <div className="mb-3 d-flex">
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        value={enlaceDescargaLab}
                        onChange={(e) => setEnlaceDescargaLab(e.target.value)}
                        placeholder="Escribe la ruta del enlace de descarga"
                    />
                    <button className="btn btn-success ms-3" onClick={changeEnlaceDescargaLab}>Guardar Ruta</button>
                </div>
            </div>
        </div>
    </div>

</div>
</div>

</div>

 

);
}
export default ApiSettings;