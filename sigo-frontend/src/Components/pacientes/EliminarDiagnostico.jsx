import { format, toZonedTime } from 'date-fns-tz';
import React, { useEffect, useMemo, useState } from 'react';
import Button from 'react-bootstrap/Button';
import { FaSpinner, FaTrash } from "react-icons/fa";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import PacienteService from '../../services/PacienteService';
import GenerarModal from '../GenerarModal';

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

const EliminarDiagnostico = ({ showModal, handleCloseModal, rutFijo, paciente, selectedCie10 }) => {
// --- Variables ---
    const [loading, setLoading] = useState(false);
    const [diagnosticos, setDiagnosticos] = useState([]);

    // Auth y Services
    const { token, rutTratante, role } = useAuth();
    const pacienteService = useMemo(() => new PacienteService(token), [token]);

    useEffect(() => {
        if (paciente) {
            setDiagnosticos(formatDiagnosticosFecha(paciente.diagnosticos));
        }
    }, [paciente]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Filtrar el diagnóstico a eliminar
            const diagnosticosActualizados = diagnosticos.filter(diagnostico => diagnostico.cie10 !== selectedCie10);

            // Actualizar el paciente con los diagnósticos actualizados
            await pacienteService.updatePacienteEstado(rutFijo, {
                diagnosticos: diagnosticosActualizados,
            });

            showNotification(NOTIFICATION_MESSAGES.DIAGNOSTICO_DELETE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
            handleCloseModal();
            setDiagnosticos(diagnosticosActualizados); // Actualizar el estado local
            window.location.reload();
        } catch (error) {
            console.log(error);
            if (error.response) {
                showNotification(NOTIFICATION_MESSAGES.DIAGNOSTICO_DELETE_SUCCESS, NOTIFICATION_TYPES.ERROR);
            } else if (error.request) {
                showNotification(NOTIFICATION_MESSAGES.REQUEST_ERROR, NOTIFICATION_TYPES.ERROR);
            }
        } finally {
            setLoading(false);
        }
    };

    // --- Renderizado ---
    return (
        <GenerarModal
            showModal={showModal}
            handleCloseModal={handleCloseModal}
            title={<div className="modal-rojo"><FaTrash className="me-2"/>Eliminar Diagnóstico</div>}
            submitButton={
                <Button className="btn-textual btn-rojo me-2" type="submit" disabled={loading}>
                    {
                        loading
                        ? <FaSpinner className="me-2"/>
                        : <FaTrash className="me-2"/>
                    }
                    Eliminar
                </Button>
            }
            bodyText={"Se requiere confirmación para eliminar el diagnóstico definitivamente. Esta acción es irreversible y puede traer consecuencias con el seguimiento GES."}
            handleSubmit={handleSubmit}
        />
    );
};

export default EliminarDiagnostico;
