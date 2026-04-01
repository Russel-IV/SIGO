import React, { useMemo, useState } from "react";
import Button from 'react-bootstrap/Button';
import { FaSpinner, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import SolicitudService from "../../services/SolicitudService";
import '../../styles/modal.css';
import GenerarModal from "../GenerarModal";

const EliminarSolicitud = ({ showModal, handleCloseModal, solicitudId }) => {
    // --- Variables ---
    // Auth y Services
    const { token } = useAuth();
    const solicitudService = useMemo(() => new SolicitudService(token), [token]);

    const navigate = useNavigate();
    const [loading, setLoading] = useState(false); // Para bloquear el botón de envío y evitar múltiples envíos

    // --- Funciones y Hooks ---
    // DELETE
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true)

        try {
            await solicitudService.deleteSolicitud(solicitudId);
            showNotification(NOTIFICATION_MESSAGES.SOLICITUD_DELETE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
            setTimeout(() => {
                navigate(-1);
            }, 1000);
        } catch (error) {
            if (error.response) {
                showNotification(NOTIFICATION_MESSAGES.SOLICITUD_DELETE_ERROR, NOTIFICATION_TYPES.ERROR);
            } if (error.request) {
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
            title={<div className="modal-rojo"><FaTrash className="me-2"/>Eliminar Solicitud</div>}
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
            bodyText={"Se requiere confirmación para eliminar la solicitud definitivamente. Esta acción es irreversible."}
            handleSubmit={handleSubmit}
        />
    );
};

export default EliminarSolicitud;