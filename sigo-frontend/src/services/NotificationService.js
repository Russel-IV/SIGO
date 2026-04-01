import { FaCheckCircle, FaExclamationCircle, FaExclamationTriangle, FaInfoCircle } from "react-icons/fa";
import { FaCalendar, FaFile, FaHeart } from "react-icons/fa6";
import { toast } from 'react-toastify';
import '../styles/notificaciones.css';

const showNotification = (message, type) => {
    console.warn('showNotification', message, ' ', type)
    switch (type) {
        case 'success':
            toast.success(message, {
                icon: <FaCheckCircle style={{ color: '#2AC5B3' }} />,
                progressClassName: 'Toastify__progress-bar--success'
            });
            break;
        case 'error':
            toast.error(message, {
                icon: <FaExclamationCircle style={{ color: '#FF5E57' }} />,
                progressClassName: 'Toastify__progress-bar--error'
            });
            break;
        case 'warning':
            toast.warn(message, {
                icon: <FaExclamationTriangle style={{ color: '#FFA84C' }} />,
                progressClassName: 'Toastify__progress-bar--warning'
            });
            break;
        case 'info':
            toast.info(message, {
                icon: <FaInfoCircle style={{ color: '#3484D9' }} />,
                progressClassName: 'Toastify__progress-bar--info'
            });
            break;
        case 'recordatorio':
            toast.info(message, {
                icon: <FaCalendar style={{ color: '#3484D9' }} />,
                progressClassName: 'Toastify__progress-bar--info'
            });
            break;
        case 'solicitud':
            toast.info(message, {
                icon: <FaHeart style={{ color: '#FF5E57' }} />,
                progressClassName: 'Toastify__progress-bar--error'
            });
            break;
        case 'comite':
            toast.info(message, {
                icon: <FaFile style={{ color: '#FFA84C' }} />,
                progressClassName: 'Toastify__progress-bar--warning'
            });
            break;
        default:
            toast.info(message);
    }
};

export const NOTIFICATION_TYPES = {
    SUCCESS: 'success',
    ERROR: 'error',
    WARN: 'warning',
    INFO: 'info',
    NOTI_R: 'recordatorio',
    NOTI_S: 'solicitud',
    NOTI_C: 'comite',
};

export const NOTIFICATION_MESSAGES = {
    // Generales
    LOGIN_AUTH_ERROR: 'Credenciales incorrectas.',
    LOGIN_ERROR: 'Hubo un error y no se pudo iniciar sesión. Por favor, revise sus credenciales.',
    FETCH_ERROR: 'No se pudieron obtener los datos. Inténtelo más tarde.',
    REQUEST_ERROR: 'No se pudo contactar con el servidor, la base de datos de SIGO no está disponible. Contacto del Servicio Técnico: 32 2 236872.',
    NIH_ERROR: 'La base de datos de NIH no está disponible. Por favor, ingrese la información manualmente.',
    USE_PACIENTE_ERROR: 'Hubo un error y no se pudo redirigir al paciente.',
    USE_COMITE_ERROR: 'Hubo un error y no se pudo redirigir al comité.',
    USE_SOLICITUD_ERROR: 'Hubo un error y no se pudo redirigir a la solicitud.',

    // Pacientes
    PACIENTE_SUCCESS: 'Paciente registrado con éxito.',
    PACIENTE_ERROR: 'Hubo un error al registrar el paciente.',
    PACIENTE_EDIT_SUCCESS: 'Paciente editado con éxito.',
    PACIENTE_EDIT_ERROR: 'Hubo un error y no se pudo editar el paciente.',
    PACIENTE_DUPLICADO: 'El paciente ya se encuentra registrado en el sistema.',
    PACIENTE_NACIMIENTO: 'No se pueden registrar pacientes cuya fecha de nacimiento no ha ocurrido.',
    PACIENTE_DEFUNCION_SUCCCESS: 'Estado de defunción del paciente actualizado con éxito.',
    PACIENTE_DEFUNCION_ERROR: 'Hubo un error y no se pudo actualizar el estado de defunción del paciente.',
    PACIENTE_DONWLOAD_SUCCESS: 'La descarga de las fichas oncológicas debería comenzar pronto.',
    PACIENTE_DONWLOAD_ERROR: 'Hubo un error y no se pudieron descargar las fichas oncológicas. Contacto del Servicio Técnico: 32 2 236872.',
    PACIENTE_RESULTADOS_SUCCESS: 'Imágenes de los exámenes del paciente obtenidas con éxito.',
    PACIENTE_RESULTADOS_ERROR: 'Hubo un error y no se pudieron obtener las imágenes de los exámenes del paciente.',

    // Comités
    COMITE_SUCCESS: 'Comité agendado con éxito.',
    COMITE_ERROR: 'Hubo un error y no se pudo agendar el comité.',
    COMITE_FALLECIDO: 'No se puede agendar un comité a un paciente fallecido.',
    COMITE_EDIT_SUCCESS: 'Comité editado con éxito.',
    COMITE_EDIT_ERROR: 'Hubo un error y no se pudo editar el comité.',
    COMITE_DELETE_SUCCESS: 'Comité eliminado con éxito.',
    COMITE_DELETE_ERROR: 'Hubo un error y no se pudo eliminar el comité.',
    COMITE_ACTA_SUCCESS: 'Acta de comité generada con éxito. La descarga debería comenzar pronto.',
    COMITE_ACTA_ERROR: 'Hubo un error y no se pudo generar el acta de comité.',
    COMITE_DONWLOAD_SUCCESS: 'La descarga de los comités debería comenzar pronto.',
    COMITE_DONWLOAD_DATE_ERROR: 'La fecha de inicio no puede ser mayor que la fecha de término.',
    COMITE_DONWLOAD_ERROR: 'Hubo un error y no se pudieron descargar los comités. Contacto del Servicio Técnico: 32 2 236872.',

    // Solicitudes
    SOLICITUD_AMB_SUCCESS: 'Solicitud ambulatoria emitida con éxito.',
    SOLICITUD_HSP_SUCCESS: 'Solicitud hospitalaria emitida con éxito.',
    SOLICITUD_ERROR: 'Hubo un error y no se pudo emitir la solicitud.',
    SOLICITUD_FALLECIDO: 'No se puede emitir una solicitud a un paciente fallecido.',
    SOLICITUD_EDIT_SUCCESS: 'Solicitud editada con éxito.',
    SOLICITUD_EDIT_ERROR: 'Hubo un error y no se pudo editar la solicitud.',
    SOLICITUD_EDIT_UNKNOWN: 'La solicitud que intenta editar ya no existe.',
    SOLICITUD_DELETE_SUCCESS: 'Solicitud eliminada con éxito.',
    SOLICITUD_DELETE_ERROR: 'Hubo un error y no se pudo eliminar la solicitud.',
    SOLICITUD_DONWLOAD_SUCCESS: 'La descarga de las solicitudes debería comenzar pronto.',
    SOLICITUD_DONWLOAD_DATE_ERROR: 'La fecha de inicio no puede ser mayor que la fecha de término.',
    SOLICITUD_DONWLOAD_ERROR: 'Hubo un error y no se pudieron descargar las solicitudes. Contacto del Servicio Técnico: 32 2 236872.',
    SOLICITUD_EXAMEN_SUCCES: 'El examen quedó vinculado a esta solicitud con éxito.',
    SOLICITUD_EXAMEN_ERROR: 'Hubo un error y no se pudo vincular el examen a esta solicitud.',

    // Archivos
    ARCHIVO_SUCCESS: 'Archivo subido con éxito.',
    ARCHIVO_ERROR: 'Hubo un error y no se pudo subir el archivo.',
    ARCHIVO_DELETE_SUCCESS: 'Archivo eliminado con éxito.',
    ARCHIVO_DELETE_ERROR: 'Hubo un error y no se pudo eliminar el archivo.',

    // Diagnósticos
    DIAGNOSTICO_SUCCESS: 'Diagnóstico añadido con éxito.',
    DIAGNOSTICO_ERROR: 'Hubo un error y no se pudo añadir el diagnóstico.',
    DIAGNOSTICO_DELETE_SUCCESS: 'Diagnóstico eliminado con éxito.',
    DIAGNOSTICO_DELETE_ERROR: 'Hubo un error y no se pudo eliminar el diagnóstico.',

    // Bitácoras
    BITACORA_SUCCESS: 'Bitácora registrada con éxito.',
    BITACORA_ERROR: 'Hubo un error y no se pudo registrar la bitácora.',
    BITACORA_EDIT_SUCCESS: 'Bitácora editada con éxito.',
    BITACORA_EDIT_ERROR: 'Hubo un error y no se pudo editar la bitácora.',
    BITACORA_DELETE_SUCCESS: 'Bitácora eliminada con éxito.',
    BITACORA_DELETE_ERROR: 'Hubo un error y no se pudo eliminar la bitácora.',

    // Estadísticas
    CRITICOS_SUCCESS: 'Tasas de mortalidad actualizadas con éxito.',
    CRITICOS_ERROR: 'Hubo un error y no se pudo actualizar las tasas de mortalidad.',
    CRITICOS_SOLS_ERROR: 'Hubo un error en el cálculo de los índices de criticidad producto de las solicitudes.',
    CRITICOS_DIAG_ERROR: 'Hubo un error en el cálculo de los índices de criticidad producto de los comités.',

    // Usuarios
    USUARIO_CREATE_SUCCESS: 'Usuario creado con éxito.',
    USUARIO_CREATE_ERROR: 'Hubo un error y no se pudo crear el usuario.',
    USUARIO_EDIT_SUCCESS: 'Usuario editado con éxito.',
    USUARIO_EDIT_ERROR: 'Hubo un error y no se pudo editar el usuario.',
    USUARIO_DELETE_SUCCESS: 'Usuario eliminado con éxito.',
    USUARIO_DELETE_ERROR: 'Hubo un error y no se pudo eliminar el usuario.',

    // Síntomas
    SINTOMA_ERROR: 'Hubo un error y no se pudieron cargar los síntomas.',
    SINTOMA_ADD_SUCCESS: 'Síntoma agregado con éxito.',
    SINTOMA_ADD_ERROR: 'Hubo un error y no se pudo agregar el síntoma.',
    SINTOMA_DELETE_SUCCESS: 'Síntoma eliminado con éxito.',
    SINTOMA_DELETE_ERROR: 'Hubo un error y no se pudo eliminar el síntoma.',

    // Eventos
    EVENTO_CREATE_SUCCESS: 'Evento creado con éxito.',
    EVENTO_CREATE_ERROR: 'Hubo un error y no se pudo crear el evento.',
    EVENTO_EDIT_SUCCESS: 'Evento editado con éxito.',
    EVENTO_EDIT_ERROR:  'Hubo un error y no se pudo editar el evento.',
    EVENTO_DELETE_SUCCESS: 'Evento eliminado con éxito.',
    EVENTO_DELETE_ERROR: 'Hubo un error y no se pudo eliminar el evento.',

    // Inicio
    INICIO: 'Bienvenido a SIGO.',
    INICIO_PACIENTE_ERROR: 'Hubo un error y no se pudieron obtener los pacientes.',
    INICIO_COMITE_ERROR: 'Hubo un error y no se pudieron obtener los comités.',
    INICIO_SOLICITUD_ERROR: 'Hubo un error y no se pudieron obtener las solicitudes.',

    // Calendario
    EYT_LOAD_ERROR: 'Hubo un error y no se pudo obtener los eventos del calendario.',
};

export default showNotification;
