import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../services/NotificationService';
import PacienteService from '../services/PacienteService';

const usePacienteProfile = () => {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { token } = useAuth();
  const pacienteService = new PacienteService(token);

  const handleShowProfile = useCallback(async (paciente) => {
    setLoading(true);
    setError(null);
    try {
      const { data: { solicitudes, tickets, ...userData } } = await pacienteService.getPacienteByRut(paciente.rut);
      
      // Navegar a la página de perfil y pasar el successMessage
      navigate('/profile', {
        state: { user: userData, solicitudes, tickets }, // Incluir el successMessage
        // replace: true
      });
    } catch (error) {
      showNotification(NOTIFICATION_MESSAGES.USE_PACIENTE_ERROR, NOTIFICATION_TYPES.ERROR);
      const errorMsg = error.response?.data?.message || 'No se puede obtener la información del paciente.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [navigate, pacienteService]);
  
  return { handleShowProfile, error, loading };
};

export default usePacienteProfile;
