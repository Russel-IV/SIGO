import { format, toZonedTime } from 'date-fns-tz';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Button from 'react-bootstrap/Button';
import { FaMagnifyingGlassPlus } from "react-icons/fa6";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import PacienteService from '../../services/PacienteService';
import GenerarModal from '../GenerarModal';
import FuncionesGes from './funcionesGes/FuncionesGes';
import SolicitudService from '../../services/SolicitudService';

function getFormattedDateTime(dateString, timeZone = 'America/Santiago') {
    try {
        const date = dateString ? new Date(dateString) : new Date();
        if (isNaN(date.getTime())) {
            throw new Error("Invalid Date");
        }
        const zonedDate = toZonedTime(date, timeZone);
        return format(zonedDate, "yyyy-MM-dd", { timeZone });
    } catch (error) {
        console.error("Invalid date value:", dateString);
        return ""; // or a default date format if necessary
    }
}

function formatDiagnosticosFecha(diagnosticos) {
    return diagnosticos.map(diagnostico => {
        const fechaFormateada = getFormattedDateTime(diagnostico.fecha);
        return {
            ...diagnostico,
            fecha: fechaFormateada
        };
    });
}

const DiagnosticoModal = ({ showModal, handleCloseModal, rutFijo, paciente, ges }) => {

    // Auth y Services
    const { token, rutTratante, role } = useAuth();
    const pacienteService = useMemo(() => new PacienteService(token), [token]);
    const funcionesGes = new FuncionesGes();
    const solicitudService = useMemo(() => new SolicitudService(token), [token]);
    // --- Variables ---
    const [loading, setLoading] = useState(false);
    const [Diagnosticos, setDiagnosticos] = useState([]);
    const [errorMessage, setErrorMessage] = useState ('')
    const [formData, setformData] = useState({
        rutPaciente: rutFijo || "",
        cie10: "",
        fecha: "",
    });

    useEffect(() => {
        if (paciente) {
            setDiagnosticos(formatDiagnosticosFecha(paciente.diagnosticos));
        }
    }, [paciente]);

    const resetForm = useCallback(() => {
        setformData({
            rutPaciente: rutFijo || "",
            cie10: "",
            fecha: "",
        });
    }, [rutFijo]);

    useEffect(() => {
        if (showModal) {
            const currentDateTime = getFormattedDateTime();
            setformData((prevData) => ({
                ...prevData,
                fecha: currentDateTime,
            }));
        } else {
            resetForm();
        }
    }, [showModal, resetForm]);

    // Input
    const handleChange = (e) => {
        const { name, value } = e.target;
        setformData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };
    const validarCie10 = (cie10) => {
        const cie10Regex = /^[A-Z]\d{2,3}$/; // Una letra seguida de exactamente 2 o 3 numeros
        return cie10Regex.test(cie10);
    };
    
    const handleCie10Change = (event) => {
        const newCie10 = event.target.value.toUpperCase(); // convierte minusculas a mayusculas
        if (validarCie10(newCie10) || newCie10 === '' || /^[A-Z]\d{0,3}$/.test(newCie10)) {
            //actualizaciones validas
            setformData(prevState => ({ ...prevState, cie10: newCie10 }));
            setErrorMessage(''); 
        } else {
            setErrorMessage('El formato debe ser una letra seguida de 2 a 3 números');
        }
    };
    

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Crear un nuevo array de diagnósticos incluyendo el nuevo diagnóstico
            const diagnosticosActualizados = [...Diagnosticos, {
                cie10: formData.cie10,
                fecha: formData.fecha,
            }];

            // Actualizar el paciente con los diagnósticos actualizados
            await pacienteService.updatePacienteEstado(formData.rutPaciente, {
                diagnosticos: diagnosticosActualizados,
                etapa: 1, //Suponiendo que uno es 'diagnostico'
            });

            // Ahora vemos si, dependiendo del ges que tenga el paciente, creamos automaticamente una solicitud
            if (ges != '' && ges != null){
                const solicitudNueva = funcionesGes.gesModalDiagnostico(ges, formData.cie10, rutFijo, role, rutTratante);

                //si el objeto no esta vacío, lo creamos.
                if( Object.keys(solicitudNueva).length != 0 ){
                    await solicitudService.saveSolicitud(solicitudNueva);
                }

            }
            showNotification(NOTIFICATION_MESSAGES.DIAGNOSTICO_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
            handleCloseModal();
            setDiagnosticos(diagnosticosActualizados); // Actualizar el estado local
            window.location.reload()
        } catch (error) {
            console.log(error) //add by R
            if (error.response) {
                showNotification(NOTIFICATION_MESSAGES.DIAGNOSTICO_ERROR, NOTIFICATION_TYPES.ERROR);
            } if (error.request) {
                showNotification(NOTIFICATION_MESSAGES.REQUEST_ERROR, NOTIFICATION_TYPES.ERROR);
            }
        } finally {
            setLoading(false);
        }
    };

    const formFields = [
        {
            type: "text",
            id: "rutPaciente",
            label: "RUT",
            placeholder: "Ingrese el RUT",
            required: true,
            value: formData.rutPaciente,
            readOnly: !!rutFijo ? true : false,
            onChange: !!rutFijo ? null : handleChange
        },
        {
            type: "text",
            id: "cie10",
            label: "CIE-10",
            placeholder: "Ingrese el código CIE-10 del diagnóstico",
            required: true,
            value: formData.cie10,
            onChange: handleCie10Change,
            errorMessage: errorMessage
        },
        {
            type: "date",
            id: "fecha",
            label: "Fecha",
            required: true,
            value: formData.fecha,
            onChange: handleChange
        },
    ];

    return (
        <GenerarModal
            showModal={showModal}
            handleCloseModal={handleCloseModal}
            title={
                <div className="modal-verde">
                    <FaMagnifyingGlassPlus className="me-2" />
                    Añadir Diagnóstico
                </div>
            }
            submitButton={
                <Button
                    className="btn-textual btn-verde me-2"
                    type="submit"
                    disabled={loading}
                >
                    <FaMagnifyingGlassPlus className="me-2" />
                    Añadir
                </Button>
            }
            formFields={formFields}
            formData={formData}
            handleSubmit={handleSubmit}
        >
        </GenerarModal>
    );
};

export default DiagnosticoModal;
