import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from "../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../services/NotificationService';
import PacienteService from "../services/PacienteService";
import TicketService from "../services/TicketService";

const useTicketComite = () => {
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const { token } = useAuth();
    const ticketService = useMemo(() => new TicketService(token), [token]);
    const pacienteService = useMemo(() => new PacienteService(token), [token]);

    const handleShowComite = async (rut, id) => {
        try {
            const response = await ticketService.getTicketsById(id);
            const ticket = response.data;
            const pacienteResponse = await pacienteService.getPacienteByRut(rut);
            const paciente = pacienteResponse.data;
            navigate(`/tickets/${rut}/${id}`, {
                state: { ticket: ticket, paciente: paciente },
            });
        } catch (error) {
            showNotification(NOTIFICATION_MESSAGES.USE_COMITE_ERROR, NOTIFICATION_TYPES.ERROR);
            setError("Error al obtener el ticket:", error);
        }
    };

    return { handleShowComite, error }
};

export default useTicketComite;
