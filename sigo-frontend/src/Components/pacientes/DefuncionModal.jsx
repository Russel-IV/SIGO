import React, { useEffect, useMemo, useState } from "react";
import Button from 'react-bootstrap/Button';
import { FaExchangeAlt, FaSpinner } from "react-icons/fa";
import { FaDove } from "react-icons/fa6";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import PacienteService from "../../services/PacienteService";
import '../../styles/modal.css';
import GenerarModal from "../GenerarModal";

const DefuncionModal = ({ showModal, handleCloseModal, pacienteActual, setPacienteActual }) => {
    // --- Variables ---
    const [fechaDefuncion, setFechaDefuncion] = useState('');
    const { token } = useAuth();
    const pacienteService = useMemo(() => new PacienteService(token), [token]);
    const [loading, setLoading] = useState(false);

    // --- Funciones y Hooks ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (pacienteActual?.estado === 0 && !fechaDefuncion) {
            setLoading(false);
            return;
        }

        let updatedPaciente;
        try {
            if (pacienteActual?.estado === 1) {
                // Revertir el estado de fallecido
                updatedPaciente = { estado: 0, fechaDefuncion: "" };
            } else {
                // Marcar como fallecido
                updatedPaciente = { fechaDefuncion, estado: 1 };
            }

            const response = await pacienteService.updatePacienteEstado(pacienteActual.rut, updatedPaciente);
            
            if (response.status === 201) {
                const paciente = await pacienteService.getPacienteByRut(pacienteActual.rut);
                setPacienteActual(paciente.data);
                showNotification(NOTIFICATION_MESSAGES.PACIENTE_DEFUNCION_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
                handleCloseModal();
            }
        } catch (error) {
            if (error.response) {
                showNotification(NOTIFICATION_MESSAGES.PACIENTE_DEFUNCION_ERROR, NOTIFICATION_TYPES.ERROR);
            } else if (error.request) {
                showNotification(NOTIFICATION_MESSAGES.REQUEST_ERROR, NOTIFICATION_TYPES.ERROR);
            }
        } finally {
            setLoading(false);
        }
    };

    // cerrar el modal
    useEffect(() => {
        if (!showModal) {
            setFechaDefuncion('');
        }
    }, [showModal]);

    // --- Renderizado ---
    return (
        <GenerarModal
            showModal={showModal}
            handleCloseModal={handleCloseModal}
            title={pacienteActual?.estado === 1
                ? <div className="modal-rojo"><FaDove className="me-2"/>Revertir Defunción</div>
                : <div className="modal-rojo"><FaDove className="me-2"/>Registrar Defunción</div>
            }
            submitButton={
                <Button className="btn-textual btn-rojo me-2" type="submit" disabled={loading}>
                    {pacienteActual?.estado === 1
                        ? loading
                            ? <><FaSpinner className="me-2"/>Revertir</>
                            : <><FaExchangeAlt className="me-2"/>Revertir</>
                        : loading
                            ? <><FaSpinner className="me-2"/>Registrar</>
                            : <><FaDove className="me-2"/>Registrar</>
                    }
                </Button>
            }
            bodyText={pacienteActual?.estado === 1
                ? "El paciente dejará de estar registrado como fallecido. Podrá revertir esta acción posteriormente."
                : ""
            }
            formFields={pacienteActual?.estado === 0 ? [
                {
                    type: 'date',
                    id: 'fechaDefuncion',
                    label: 'Fecha de Defunción',
                    required: true,
                    onChange: (e) => setFechaDefuncion(e.target.value)
                },
            ] : []}
            handleSubmit={handleSubmit}
        />
    );
};

export default DefuncionModal;
