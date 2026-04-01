import { format, toZonedTime } from 'date-fns-tz';
import React, { useEffect, useState } from "react";
import Button from 'react-bootstrap/Button';
import { FaPersonCirclePlus } from "react-icons/fa6";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import PacienteService from "../../services/PacienteService";
import SistemaDDService from "../../services/SistemaDatosDemograficosService";
import '../../styles/modal.css';
import { opcionesGes2, opcionesSexo } from "../Filtro";
import GenerarModal from '../GenerarModal';
import FuncionesGes from './funcionesGes/FuncionesGes';
import CalendarService from '../../services/CalendarService';
// import { detectarGES } from '../../services/GesService';


const PatientModal = ({ showModal, handleCloseModal, fetchPacientes }) => {
    // --- Variables ---
    const [formData, setFormData] = useState({
        rut: "",
        nombres: "",
        fechaNacimiento: "",
        fechaIngreso: "",
        fechaLimite: null,
        telefono: "",
        correo: "",
        estado: 0,
        apellidos: "",
        sexo: 0,
        diagnosticos: [],
        tickets: [],
        solicitudes: [],
        historia: [],
        etapa: 0,
        ges: "",
        bitacora: [],
    });

    // Auth y Services
    const { token } = useAuth();
    const pacienteService = new PacienteService(token);
    const sistemaDDService = new SistemaDDService(token);
    const funcionesGes = new FuncionesGes();
    const calendarService = new CalendarService(token);

    // Otras
    const [loading, setLoading] = useState(true); // Para bloquear el botón de envío y evitar múltiples envíos
    const [check, setCheck] = useState(false)

    // --- Funciones y Hooks ---
    // Resets
    const resetForm = () => {
        setFormData({
            rut: "",
            nombres: "",
            fechaNacimiento: "",
            fechaIngreso: "",
            fechaLimite: null,
            telefono: "",
            correo: "",
            estado: 0,
            apellidos: "",
            sexo: 0,
            diagnosticos: [],
            tickets: [],
            solicitudes: [],
            historia: [],
            etapa: 0,
            ges: "",
            bitacora: [],
        });
    };

    // Input
    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value,
        }));
    };

    // Verificación RUT x NIH
    const validarRut = (rut) => {
        const rutRegex = /^\d{7,8}-[\dkK]$/;
        return rutRegex.test(rut);
    };

    // Función para manejar el input del RUT
    const handleRutChange = async (event) => {
        setLoading(true);
        const newRut = event.target.value;
        setFormData(prevState => ({ ...prevState, rut: newRut }));

        if (newRut.length === 0) {
            resetForm();
        } else if (validarRut(newRut)) {
            try {
                const settings = await sistemaDDService.getRutas();
                const respuesta = (await sistemaDDService.getDatosDemograficos(settings.rutaEndpoint,newRut)).data;
                console.log('debug:', respuesta);
                
                let nombre = '';
                let fechaNacimiento = '';
                let telefono = '';
                let correo = '';
                let sexo = '';
                
                // El orden importa muchisimo
                const [nombreRes, fechaNacimientoRes, correoRes, telefonoRes, sexoRes] = await Promise.allSettled([
                    sistemaDDService.getNombre(respuesta, settings.rutaNombre),
                    sistemaDDService.getFechaNacimiento(respuesta, settings.rutaFechaNacimiento),
                    sistemaDDService.getCorreo(respuesta, settings.rutaCorreo),
                    sistemaDDService.getTelefono(respuesta, settings.rutaTelefono),
                    sistemaDDService.getSexo(respuesta, settings.rutaSexo),
                ]);
    
                if (nombreRes.status === 'fulfilled') {
                    nombre = nombreRes.value;
                } else {
                    console.log('Error obteniendo nombre:', nombreRes.reason);
                }
            
                if (fechaNacimientoRes.status === 'fulfilled') {
                    fechaNacimiento = fechaNacimientoRes.value;
                    const formatoFecha = settings.formatoFecha.split("/");
                    const partes = fechaNacimiento.split(/[^0-9]/); //separamos la fecha de nacimiento
                    console.log(fechaNacimiento);
                    // La nueva fecha
                    let dia = '';
                    let mes = '';
                    let anio = '';
    
                    
                    if (formatoFecha[0] === "DD"){
                        dia = partes[0];
                    }else if (formatoFecha[0] === "MM"){
                        mes = partes[0];
                    }else if (formatoFecha[0] === "YYYY"){
                        anio = partes[0];
                    }
    
                    if (formatoFecha[1] === "DD"){
                        dia = partes[1];
                    }else if (formatoFecha[1] === "MM"){
                        mes = partes[1];
                    }else if (formatoFecha[1] === "YYYY"){
                        anio = partes[1];
                    }
    
                    if (formatoFecha[2] === "DD"){
                        dia = partes[2];
                    }else if (formatoFecha[2] === "MM"){
                        mes = partes[2];
                    }else if (formatoFecha[2] === "YYYY"){
                        anio = partes[2];
                    }
                    // Sumar un 0 al mes y/o día
                    fechaNacimiento = `${anio}-${mes.padStart(2,'0')}-${dia.padStart(2,'0')}`;
                    console.log('test fecha', fechaNacimiento);
    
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
                    // Dejarlo como ==, no cambiar por ===
                    if(sexo == settings.masculinoEqv){
                        sexo = 0;
                    }else if(sexo == settings.femeninoEqv ){
                        sexo = 1;
                    }
                } else {
                    console.log('Error obteniendo sexo:', sexoRes.reason);
                }
                
                //console.log(formData.rut);
                // console.log(paciente); //debug
                setFormData({
                    // Acá autorrellenamos con los datos del 'Sistema de Datos Demograficos'
                    rut: newRut, //antes formData.rut
                    nombres: nombre,
                    
                    fechaNacimiento: fechaNacimiento,
                    telefono: telefono,
                    correo: correo,
                    sexo: sexo, // Mantiene el sexo seleccionado
                });
                
            } catch (error) {
                showNotification(NOTIFICATION_MESSAGES.NIH_ERROR, NOTIFICATION_TYPES.ERROR);
            } finally {
                setLoading(false)
                setCheck(false)
            }
        }
    };

    // POST
    const handlePostData = async (event) => {
        event.preventDefault();
        setLoading(true);
        const fechaIngreso = format(toZonedTime(new Date(), 'America/Santiago'), 'yyyy-MM-dd');

        const paciente = {
            rut: formData.rut,
            nombres: formData.nombres,
            fechaNacimiento: formData.fechaNacimiento,
            fechaIngreso: fechaIngreso,
            fechaLimite: null,
            telefono: formData.telefono,
            correo: formData.correo,
            estado: 0,
            apellidos: formData.apellidos,
            sexo: formData.sexo,
            diagnosticos: [],
            tickets: [],
            solicitudes: [],
            historia: [],
            etapa: 0,
            ges: formData.ges || "",
            bitacora: [],
        };

        //Si es GES modificamos la fechaLimite del paciente según corresponda con su GES.
        if (paciente.ges != "" && paciente.ges != null) {
            paciente.fechaLimite = funcionesGes.gesEnModalPaciente(paciente.ges);
        }

        try {
            // console.log('debug paciente', paciente);
            await pacienteService.savePaciente(paciente);
            showNotification(NOTIFICATION_MESSAGES.PACIENTE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);

            //Si todo salio bien y, además, es GES, creamos un evento en el calendario

            //console.log(formData);
            resetForm();
            fetchPacientes();
        } catch (error) {
            if (error.response) {
                if (error.response.status === 409) {
                    showNotification(NOTIFICATION_MESSAGES.PACIENTE_DUPLICADO, NOTIFICATION_TYPES.WARN);
                } else if (error.response.status === 400) {
                    showNotification(NOTIFICATION_MESSAGES.PACIENTE_NACIMIENTO, NOTIFICATION_TYPES.WARN);
                } else {
                    showNotification(NOTIFICATION_MESSAGES.PACIENTE_ERROR, NOTIFICATION_TYPES.ERROR);
                }
            } else if (error.request) {
                showNotification(NOTIFICATION_MESSAGES.REQUEST_ERROR, NOTIFICATION_TYPES.ERROR);
            }
        } finally {
            setLoading(false);
        }
    };

    // Abrir/cerrar el modal
    useEffect(() => {
        if (!showModal) {
            resetForm();
            setLoading(false);
        }
    }, [showModal]);

    // Campos del formulario
    const formFields = [
        { type: 'text', id: 'rut', label: 'RUT', placeholder: 'Ingrese el RUT sin puntos y con guión', required: true, onChange: handleRutChange }, //el onkeydown es para que se ejecute codigo solamente cuando se presione una tecla
        //{ type: 'button', id: 'check', buttonText: 'Probar', onClick: handleCheck },
        { type: 'text', id: 'nombres', label: 'Nombres', placeholder: 'Ingrese los nombres', required: true, onChange: handleInputChange },
        { type: 'text', id: 'apellidos', label: 'Apellidos', placeholder: 'Ingrese los apellidos', required: true, onChange: handleInputChange },
        { type: 'date', id: 'fechaNacimiento', label: 'Fecha de Nacimiento', required: true, onChange: handleInputChange },
        { type: 'tel', id: 'telefono', label: 'Teléfono', placeholder: 'Ingrese el número de teléfono', onChange: handleInputChange },
        { type: 'email', id: 'correo', label: 'Correo', placeholder: 'Ingrese el correo', onChange: handleInputChange },
        {
            type: 'buttonGroup',
            id: 'sexo',
            label: 'Sexo',
            options: opcionesSexo,
            required: true,
            value: formData.sexo,
            onChange: handleInputChange,
        },
        {
            type: 'select',
            id: 'ges',
            label: 'GES',
            placeholder: 'Selecciones el tipo de GES',
            options: opcionesGes2,
            value: formData.ges,
            required: false,
            onChange: handleInputChange,
        }
    ];

    // --- Renderizado ---
    return (
        <div className="container mt-5">
            <GenerarModal
                showModal={showModal}
                handleCloseModal={handleCloseModal}
                title={<div className="modal-verde"><FaPersonCirclePlus className="me-2"/>Registrar Paciente</div>}
                submitButton={<Button className="btn-textual btn-verde" type="submit" disabled={loading}><FaPersonCirclePlus className="me-2"/>Registrar</Button>}
                formFields={formFields}
                formData={formData}
                handleSubmit={handlePostData}
            />
        </div>
    );
};

export default PatientModal;