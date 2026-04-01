import { format, toZonedTime } from 'date-fns-tz';
import React, { useEffect, useMemo, useState } from "react";
import Button from 'react-bootstrap/Button';
import { FaSpinner } from 'react-icons/fa';
import { FaHeartCirclePlus } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import usePerfilPaciente from '../../hooks/usePerfilPaciente';
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import PacienteService from "../../services/PacienteService";
import SolicitudService from "../../services/SolicitudService";
import '../../styles/botones_textuales.css';
import '../../styles/modal.css';
import '../../styles/texto.css';
import { opcionesGes, opcionesTiposSolicitud, opcionesUnidad } from "../Filtro";
import GenerarModal from "../GenerarModal";
import FuncionesGes from '../pacientes/funcionesGes/FuncionesGes';


function getFormattedDateTime(dateString, timeZone = 'America/Santiago') {
    const date = new Date(dateString || new Date());
    const zonedDate = toZonedTime(date, timeZone);
    return format(zonedDate, "dd/MM/yyyy", { timeZone });
}

function formatDateToInput(dateStr) {
    // Convert format "dd/mm/yyyy" to "yyyy-mm-dd"
    if (!dateStr) return '';
    const [day, month, year] = dateStr.split('/');
    return `${year}-${month}-${day}`;
}

const SolicitudModal = ({ showModal, handleCloseModal, fetchSolicitudes, rutFijo, ticketIdFijo, ticketUnidad, ges }) => {
    // Auth y Services
    const { token, rutTratante, role } = useAuth();
    const solicitudService = useMemo(() => new SolicitudService(token), [token]);
    const pacienteService = useMemo(() => new PacienteService(token), [token]);
    const { handleShowProfile } = usePerfilPaciente();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    //const [medicosOpciones, setMedicosOpciones] = useState([]);

    //Weas GES
    const funcionesGes = new FuncionesGes();
    const [isSolicitudGes, setIsSolicitudGes] = useState(false);

    /*useEffect(() => {
        const cargarMedicos = async () => {
        try {
            const medicos = await getMedicosOpciones(token);
            // Actualiza medicosOpciones para que contenga también el RUT
            setMedicosOpciones(medicos)
        } catch (error) {
            console.error("Error cargando médicos:", error);
        }
        };
        cargarMedicos();
    }, [token]);*/

    const [formData, setformData] = useState({
        rutPaciente: rutFijo || "",
        rutTratante: (role === "MEDICO" && !ticketIdFijo) ? rutTratante : "",
        ticketId: ticketIdFijo || "",
        nombreTratante: "",
        especialidad: ticketUnidad || "",
        tipo: "",
        etapa: "",
        fechaSolicitud: "",
        fechaActualizacion: "",
        fechaLimite: "",
        estado: 0,
        observaciones: "",
        comentarios: "",
        ambulatorio: ticketIdFijo ? 0 : 1,
        ges: 0,
    });

    // --- Funciones y Hooks ---
    const resetForm = () => {
        setformData({
            rutPaciente: rutFijo || "",
            rutTratante: (role === "MEDICO" && !ticketIdFijo) ? rutTratante : "",
            ticketId: ticketIdFijo || "",
            nombreTratante: "",
            especialidad: ticketUnidad || "",
            tipo: "",
            etapa: "",
            fechaSolicitud: "",
            fechaActualizacion: "",
            fechaLimite: "",
            estado: 0,
            observaciones: "",
            comentarios: "",
            ambulatorio: ticketIdFijo ? 0 : 1,
            ges: 0,
        });
    };

    useEffect(() => {
        if (showModal) {
            const currentDateTime = getFormattedDateTime();  // Obtiene la fecha y hora actual en formato yyyy-MM-dd HH:mm
            setformData((prevData) => ({
                ...prevData,
                fechaSolicitud: currentDateTime,  // Aquí se autocompleta la fecha y hora en un solo campo
            }));
        } else {
            resetForm();
        }
    }, [showModal]);

    useEffect(() => {
        if (rutFijo) {
            setformData((prevData) => ({
                ...prevData,
                rutPaciente: rutFijo,
            }));
        }
    }, [rutFijo]);

    useEffect(() => {
        if (ticketIdFijo) {
            setformData((prevData) => ({
                ...prevData,
                ticketId: ticketIdFijo,
            }));
        }
    }, [ticketIdFijo]);

    // Input
    const handleChange = (e) => {
        
        const { name, value} = e.target;
        // Si el paciente es GES, nos aseguramos que la solicitud tenga la correspondiente fecha limite.

        if( name == 'tipo' && ges != '' && ges !=null ){ // Si editamos el campo tipo y el campo ges existe
            funcionesGes.gesModalSolicitud(ges, value, setformData, setIsSolicitudGes);
        }
        
        
        setformData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    // handle para el cambio de tratante (sirve para evitar un bug en el select de tratante)
    const handleTratanteChange = (e) => {
        const { name, value, rut} = e.target;
        setformData((prevData) => ({
            ...prevData,
            rutTratante: rut,
            [name]: value,
        }));
    };



    // POST
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true)

        const updatedFormData = {
            ...formData,
            fechaSolicitud: formatDateToInput(formData.fechaSolicitud),
            fechaActualizacion: formatDateToInput(formData.fechaSolicitud),
        };



        try {
            
            const response = await solicitudService.saveSolicitud(updatedFormData);

            //Si todo es exitoso y, además, la solicitud no es ambulatoria, o sea que esta se creó dentro de un comité, actualizamos el estado del paciente. 
            await pacienteService.updatePacienteEstado(formData.rutPaciente, {
                etapa: 2, //Suponiendo que dos es 'Tratamiento'
            });
            //Podriamos hacer un fetch pacientes para actualizar el estado del paciente, q se yo.

            if (response.data) {
                const pacienteResponse = await pacienteService.getPacienteByRut(updatedFormData.rutPaciente);
                const paciente = pacienteResponse.data;
                if (rutFijo && ticketIdFijo) {
                    showNotification(NOTIFICATION_MESSAGES.SOLICITUD_HSP_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
                    handleCloseModal();
                    navigate(`/solicitud/${formData.rutPaciente}/${formData.id}`, { state: { solicitud: formData, paciente } });
                    window.location.reload()
                } else {
                    showNotification(NOTIFICATION_MESSAGES.SOLICITUD_AMB_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
                    handleCloseModal();
                    handleShowProfile(paciente);
                    fetchSolicitudes();
                }
            }
        } catch (error) {
            if (error.response) {
                if (error.response.status === 403) {
                    showNotification(NOTIFICATION_MESSAGES.SOLICITUD_ERROR, NOTIFICATION_TYPES.WARN);
                    // toast.error("No se puede guardar la solicitud debido a un problema con el estado del paciente.");
                
                } else if (error.response.status === 400) {
                    showNotification(NOTIFICATION_MESSAGES.SOLICITUD_ERROR, NOTIFICATION_TYPES.WARN);
                    // toast.error('Datos inválidos proporcionados.');
                } else {
                    showNotification(NOTIFICATION_MESSAGES.SOLICITUD_ERROR, NOTIFICATION_TYPES.ERROR);
                }
            } else if (error.request) {
                showNotification(NOTIFICATION_MESSAGES.REQUEST_ERROR, NOTIFICATION_TYPES.ERROR);
            }
        } finally {
            setLoading(false)
        }
    };

    // Abrir/cerrar el modal
    useEffect(() => {
        if (!showModal) {
            resetForm();
        }
    }, [showModal]);
    // Campos del formulario
    const formFields = [
        {
            type: 'text',
            id: 'rutPaciente',
            label: 'RUT Paciente',
            placeholder: 'Ingrese el RUT sin puntos y con guión',
            required: true,
            pattern: "^\d{8}-[\dKk]$",
            value: formData.rutPaciente,
            onChange: !!rutFijo ? null : handleChange,
            readOnly: !!rutFijo ? true : false,
        },
        { type: 'separator' },
        {
            type: 'date',
            id: 'fechaSolicitud',
            label: 'Fecha de Emisión',
            required: true,
            value: formData.fechaSolicitud,
            onChange: handleChange,
        },
        {
            type: 'select',
            id: 'especialidad',
            label: 'Especialidad',
            placeholder: 'Seleccione la especialidad',
            options: opcionesUnidad,
            required: true,
            value: formData.especialidad, //antes, espacialidad
            onChange: handleChange,
        },
        {
            type: 'select',
            id: 'tipo',
            label: 'Tipo',
            placeholder: 'Seleccione el tipo de solicitud',
            options: opcionesTiposSolicitud,
            required: true,
            value: formData.tipo,
            onChange: handleChange,
        },
        {
            type: 'date',
            id: 'fechaLimite',
            label: 'Fecha Límite',
            required: false,
            value: formData.fechaLimite,
            onChange: handleChange,
            readOnly: isSolicitudGes,
        },
        /* ...((role === "GESTOR" && !ticketIdFijo) ? [{
            type: "select",
            id: "nombreTratante",
            label: "Tratante",
            placeholder: "Seleccione el médico tratante",
            options: medicosOpciones,
            required: true,
            value: formData.nombreTratante,
            onChange: handleTratanteChange,
        }] : []),
        ...((role === "GESTOR" && !ticketIdFijo) ? [{
            type: 'text',
            id: 'rutTratante',
            label: 'RUT Tratante',
            placeholder: 'Ingrese el RUT sin puntos y con guión',
            required: true,
            pattern: "^\d{8}-[\dKk]$",
            value: formData.rutTratante,
            onChange: handleTratanteChange,
            readOnly: true,
        }] : []), */
        {
            type: 'textarea',
            id: 'observaciones',
            label: 'Observaciones',
            placeholder: 'Ingrese sus observaciones',
            required: false,
            value: formData.observaciones,
            onChange: handleChange,
        },
        {
            type: 'buttonGroup',
            id: 'ges',
            label: 'GES',
            options: opcionesGes,
            required: true,
            value: formData.ges,
            onChange: handleChange,
        },
    ];
    // --- Renderizado ---
    return (
        <div className="container mt-5">
            <GenerarModal
                showModal={showModal}
                handleCloseModal={handleCloseModal}
                title={<div className="modal-rojo"><FaHeartCirclePlus className="me-2"/>Emitir Solicitud</div>}
                submitButton={
                    <Button className="btn-textual btn-rojo me-2" type="submit" disabled={loading}>
                        {
                            loading
                            ? <FaSpinner className="me-2"/>
                            : <FaHeartCirclePlus className="me-2"/>
                        }
                        Emitir
                    </Button>
                }
                formFields={formFields}
                formData={formData}
                handleSubmit={handleSubmit}
            />
        </div>
    );
};

export default SolicitudModal;