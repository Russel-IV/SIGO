import React, { useMemo, useState } from "react";
import Button from 'react-bootstrap/Button';
import { FaSpinner, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import TicketService from "../../services/TicketService";
import '../../styles/modal.css';
import GenerarModal from "../GenerarModal";

const EliminarComite = ({ showModal, handleCloseModal, comiteId }) => {
    // --- Variables ---

    // Auth y Services
    const { token } = useAuth();
    const ticketService = useMemo(() => new TicketService(token), [token]);

    const navigate = useNavigate();
    const [loading, setLoading] = useState(false); // Para bloquear el botón de envío y evitar múltiples envíos

    // --- Funciones y Hooks ---
    // DELETE
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true)

        try {
            await ticketService.deleteTicket(comiteId);
            showNotification(NOTIFICATION_MESSAGES.COMITE_DELETE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
            setTimeout(() => {
                navigate(-1);
            }, 1000);
        } catch (error) {
            showNotification(NOTIFICATION_MESSAGES.COMITE_DELETE_ERROR, NOTIFICATION_TYPES.ERROR);
        } finally {
            setLoading(false);
        }
    };

    // --- Renderizado ---
    return (
        <GenerarModal
            showModal={showModal}
            handleCloseModal={handleCloseModal}
            title={<div className="modal-rojo"><FaTrash className="me-2"/>Eliminar Comité</div>}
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
            bodyText={"Se requiere confirmación para eliminar el comité definitivamente. Esta acción es irreversible."}
            handleSubmit={handleSubmit}
        />
    );
};

export default EliminarComite;