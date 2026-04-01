import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from '../../auth/AuthContext';
import PacienteService from '../../services/PacienteService';
import Notification from '../Notification';
import IndiceCriticidad from './IndiceCriticidad';

function PacientesCriticos() {
    // --- Variables ---
    // Variables de React
    const navigate = useNavigate();

    // Variables de servicio
    const { token } = useAuth(); // Usa el hook del contexto
    const pacienteService = new PacienteService(token);

    // Variables del componente
    const [pacientesFiltrados, setPacientesFiltrados] = useState([]);
    const [errorMsg, setError] = useState(null);

    // --- Funciones y Hooks ---
    // Lógica para llevar a perfil del paciente desde la vista de Pacientes Críticos
    // Se define fuera del useEffect porque queremos ejecutarla solo cuando el usuario interactúa con la fila del paciente
    const handleShowProfile = async (paciente) => {
        try {
            const response = await pacienteService.getPacienteByRut(paciente.rut);
            const { solicitudes, comites, ...userData } = response.data;
            navigate('/profile', { state: { user: userData, solicitudes, comites } });
        } catch (error) {

            setError('Error al obtener los datos del paciente');
        }
    };

    // Llamado a GET de la API "SIGO Backend" para obtener todos los pacientes
    // Ideal sería cambiar el endpoint por uno que solo retorne pacientes no fallecidos
    useEffect(() => {
        const fetchPacientes = async () => {
            try {
                const response = await pacienteService.getAllPacientes();
                setPacientesFiltrados(response.data);
            } catch (error) {
                setError('Error al obtener los pacientes de la BD');
            }
        };
    
        fetchPacientes();
    }, []); // Se ejecuta solo en la primera renderización

    return (
        <div className='container mt-5'>
            <IndiceCriticidad
                pacientesFiltrados={pacientesFiltrados}
                handleShowProfile={handleShowProfile}
            >
            </IndiceCriticidad>
            {errorMsg && <Notification errorCode={503}/>}
        </div>
    );
}

export default PacientesCriticos;