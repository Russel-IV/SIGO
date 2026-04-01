import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from "../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../services/NotificationService';
import PacienteService from "../services/PacienteService";
import SolicitudService from "../services/SolicitudService";

const useSolicitud = () => {
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const { token } = useAuth();
    const solicitudService = useMemo(() => new SolicitudService(token), [token]);
    const pacienteService = useMemo(() => new PacienteService(token), [token]);

    const handleShowSolicitud = async (rut, id) => {
        try {
            const response = await solicitudService.getSolicitudById(id);
            const solicitud = response.data;
            const pacienteResponse = await pacienteService.getPacienteByRut(rut);
            const paciente = pacienteResponse.data;
            navigate(`/solicitud/${rut}/${id}`, {
                state: { solicitud: solicitud, paciente: paciente },
            });
        } catch (error) {
            showNotification(NOTIFICATION_MESSAGES.USE_SOLICITUD_ERROR, NOTIFICATION_TYPES.ERROR);
            setError("Error al obtener la solicitud:", error);
        }
    };

    return { handleShowSolicitud, error }
};

export default useSolicitud;
