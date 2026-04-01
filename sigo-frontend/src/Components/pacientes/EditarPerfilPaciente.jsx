import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Button from 'react-bootstrap/Button';
import { FaSave, FaSpinner } from "react-icons/fa";
import { FaPenToSquare } from "react-icons/fa6";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import PacienteService from '../../services/PacienteService';
import { opcionesEtapaRuta2, opcionesGes2, opcionesSexo } from "../Filtro";
import GenerarModal from '../GenerarModal';


// Función para formatear las fechas de dd/MM/yyyy a yyyy-MM-dd
const formatDate = (dateString) => {
    if (!dateString) return "";
    const [day, month, year] = dateString.split("/");
    return `${year}-${month}-${day}`;
};


function formatDiagnosticosFecha(diagnosticos) {
    return diagnosticos.map(diagnostico => {
        const fechaFormateada = formatDate(diagnostico.fecha);
        return {
            ...diagnostico,
            fecha: fechaFormateada
        };
    });
}

const DiagnosticoModal = ({ showModal, handleCloseModal, pacienteActual }) => {
    // --- Variables ---
    const [formData, setFormData] = useState({
        rut: "",
        nombres: "",
        fechaNacimiento: "",
        fechaIngreso: "",
        fechaLimite: null,
        telefono: "",
        correo: "",
        estado: 0,
        apellidos: "",
        sexo: 0,
        diagnosticos: [],
        tickets: [],
        solicitudes: [],
        historia: [],
        etapa: 0,
        ges: "",
        bitacora: [],
    });

    useEffect(() => {
        if (pacienteActual) {
            setFormData({
                ...pacienteActual,
                fechaNacimiento: formatDate(pacienteActual.fechaNacimiento),
                fechaIngreso: formatDate(pacienteActual.fechaIngreso),
                fechaLimite: pacienteActual.fechaLimite ? formatDate(pacienteActual.fechaLimite) : null,
                fechaDefuncion: pacienteActual.fechaDefuncion ? formatDate(pacienteActual.fechaDefuncion) : null,
                diagnosticos: pacienteActual.diagnosticos ? formatDiagnosticosFecha(pacienteActual.diagnosticos) : []

            });
        }
    }, [pacienteActual]);


    // Auth y Services
    const { token } = useAuth();
    const pacienteService = useMemo(() => new PacienteService(token), [token]);

    // Otras
    const [loading, setLoading] = useState(false);

    // Input
    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value,
        }));
    };

    const resetForm = useCallback(() => {
        if (pacienteActual) {
            setFormData({
                ...pacienteActual,
                fechaNacimiento: formatDate(pacienteActual.fechaNacimiento),
                fechaIngreso: formatDate(pacienteActual.fechaIngreso),
                fechaLimite: pacienteActual.fechaLimite ? formatDate(pacienteActual.fechaLimite) : null,
                fechaDefuncion: pacienteActual.fechaDefuncion ? formatDate(pacienteActual.fechaDefuncion) : null,
                diagnosticos: pacienteActual.diagnosticos ? formatDiagnosticosFecha(pacienteActual.diagnosticos) : []

            });
        }
    }, [pacienteActual]);

    useEffect(() => {
        if (!showModal) {
            resetForm();
        }
    }, [showModal, resetForm]);

    // UPDATE
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await pacienteService.updatePacienteEstado(formData.rut, formData);
            showNotification(NOTIFICATION_MESSAGES.PACIENTE_EDIT_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
            handleCloseModal();
            window.location.reload()
        } catch (error) {
            if (error.response) {
                showNotification(NOTIFICATION_MESSAGES.PACIENTE_EDIT_ERROR, NOTIFICATION_TYPES.ERROR);
            } else if (error.request) {
                showNotification(NOTIFICATION_MESSAGES.REQUEST_ERROR, NOTIFICATION_TYPES.ERROR);
            }
        } finally {
            setLoading(false);
        }
    };

    const formFields = [
        { type: 'text', id: 'rut', label: 'RUT', placeholder: 'Ingrese el RUT sin puntos y con guión', required: true, onChange: handleInputChange, readOnly: true },
        { type: 'separator' },
        {
            type: 'select',
            id: 'ges',
            label: 'GES',
            placeholder: 'Selecciones el tipo de GES',
            options: opcionesGes2,
            value: formData.ges,
            required: false,
            onChange: handleInputChange,
        },
        {
            type: 'buttonGroup',
            id: 'etapa',
            label: 'Etapa',
            options: opcionesEtapaRuta2,
            value: formData.etapa,
            required: true,
            onChange: handleInputChange,
        },
        { type: 'separator' },
        { type: 'text', id: 'nombres', label: 'Nombres', placeholder: 'Ingrese los nombres', required: true, onChange: handleInputChange },
        { type: 'text', id: 'apellidos', label: 'Apellidos', placeholder: 'Ingrese los apellidos', required: true, onChange: handleInputChange },
        { type: 'date', id: 'fechaNacimiento', label: 'Fecha de Nacimiento', required: true, onChange: handleInputChange },
        { type: 'tel', id: 'telefono', label: 'Teléfono', placeholder: 'Ingrese el número de teléfono', onChange: handleInputChange },
        { type: 'email', id: 'correo', label: 'Correo', placeholder: 'Ingrese el correo', onChange: handleInputChange },
        {
            type: 'buttonGroup',
            id: 'sexo',
            label: 'Sexo',
            options: opcionesSexo,
            required: true,
            value: formData.sexo,
            onChange: handleInputChange,
        },
    ];

    return (
        <GenerarModal
            showModal={showModal}
            handleCloseModal={handleCloseModal}
            title={
                <div className="modal-azul">
                    <FaPenToSquare className="me-2"/>
                    Editar Perfil
                </div>
            }
            submitButton={
                <Button className="btn-textual btn-azul me-2" type="submit" disabled={loading}>
                    {
                    loading
                        ? <FaSpinner className="me-2"/>
                        : <FaSave className="me-2"/>
                        }
                    Guardar
                </Button>
            }
            formFields={formFields}
            formData={formData}
            handleSubmit={handleSubmit}
        />
    );
};

export default DiagnosticoModal;
