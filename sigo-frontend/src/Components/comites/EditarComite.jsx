import React, { useEffect, useMemo, useState } from "react";
import Button from 'react-bootstrap/Button';
import { FaSave, FaSpinner } from "react-icons/fa";
import { FaPenToSquare } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import TicketService from "../../services/TicketService";
import '../../styles/modal.css';
import { getMedicosOpciones, opcionesEcog, opcionesEstadosComites, opcionesUnidad } from "../Filtro";
import GenerarModal from "../GenerarModal";

const EditarComite = ({ showModal, handleCloseModal, formDataOg, paciente }) => {
    // --- Variables ---
    const [formData, setformData] = useState(formDataOg);

    // Auth y Services
    const { token } = useAuth();
    const ticketService = useMemo(() => new TicketService(token), [token]);

    // Otras
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const [medicosOpciones, setMedicosOpciones] = useState([]);

    useEffect(() => {
        const cargarMedicos = async () => {
            try {
                const medicos = await getMedicosOpciones(token);
                // Actualiza medicosOpciones para que contenga también el RUT
                setMedicosOpciones(medicos)
            } catch (error) {
                console.error("Error cargando médicos:", error);
            }
        };
        cargarMedicos();
    }, [token]);

    // --- Funciones y Hooks ---
    // Resets
    const resetForm = () => {
        setformData(formDataOg);
    };

    // Input
    const handleChange = (e) => {
        const { name, value, rut} = e.target;
        setformData((prevData) => ({
            ...prevData,
            rutTratante: rut,
            [name]: value,
        }));
    };

    // UPDATE
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true)
        try {
            await ticketService.updateTicket(formData.id, formData);
            const ticket = await ticketService.getTicketsById(formData.id);
            showNotification(NOTIFICATION_MESSAGES.COMITE_EDIT_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
            handleCloseModal();
            navigate(`/tickets/${formData.rutPaciente}/${formData.id}`,
                {
                    state: { ticket: ticket.data, paciente },
                    replace: true,
                });
        } catch (error) {
            showNotification(NOTIFICATION_MESSAGES.COMITE_EDIT_ERROR, NOTIFICATION_TYPES.ERROR);
        } finally {
            setLoading(false)
        }
    };

    // Abrir/cerrar el modal
    useEffect(() => {
        if (!showModal) {
            resetForm();
        }
    }, [showModal]);

    // Campos del formulario
    const formFields = [
        {
            type: 'text',
            id: 'rutPaciente',
            label: 'RUT',
            placeholder: 'Ingrese el RUT sin puntos y con guión',
            required: true,
            pattern: "^\d{8}-[\dKk]$",
            value: formData.rutPaciente,
            readOnly: true,
        },
        { type: 'separator' },
        {
            type: 'date',
            id: 'fechaPresentacion',
            label: 'Fecha de Presentación',
            required: true,
            value: formData.fechaPresentacion,
            onChange: handleChange,
        },
        {
            type: 'buttonGroup',
            id: 'estado',
            label: 'Estado',
            options: opcionesEstadosComites,
            required: true,
            value: formData.estado,
            onChange: handleChange,
        },
        {
            type: 'select',
            id: 'unidad',
            label: 'Unidad',
            placeholder: 'Seleccione la unidad',
            options: opcionesUnidad,
            required: true,
            value: { label: formData.unidad, value: formData.unidad },
            onChange: handleChange,
        },
        { type: 'separator' },
        {
            type: "select",
            id: "nombreTratante",
            label: "Tratante",
            placeholder: "Seleccione el médico tratante",
            options: medicosOpciones,
            required: true,
            value: formData.nombreTratante,
            onChange: handleChange
        },
        {
            type: "text",
            id: "rutTratante",
            label: "RUT Tratante",
            placeholder: "Ingrese el RUT sin puntos y con guión",
            required: true,
            readOnly: true,
            pattern: "^d{8}-[dKk]$",
            value: formData.rutTratante,
            onChange: handleChange
        },
        {
            type: 'textarea',
            id: 'participantes',
            label: 'Participantes',
            placeholder: 'Ingrese los participantes',
            required: false,
            value: formData.participantes,
            onChange: handleChange
        },
        { type: 'separator' },
        {
            type: 'select',
            id: 'ecog',
            label: 'ECOG',
            placeholder: 'Seleccione el puntaje ECOG',
            options: opcionesEcog,
            required: false,
            value: { label: 'ECOG ' + formData.ecog.toString(), value: formData.ecog },
            onChange: handleChange,
        },
        {
            type: 'textarea',
            id: 'respuesta',
            label: 'Respuesta',
            placeholder: 'Ingrese la respuesta',
            required: false,
            value: formData.respuesta,
            onChange: handleChange
        },
    ];

    // --- Renderizado ---
    return (
        <GenerarModal
            showModal={showModal}
            handleCloseModal={handleCloseModal}
            title={<div className="modal-azul"><FaPenToSquare className="me-2"/>Editar Comité</div>}
            submitButton={
                <Button className="btn-textual btn-azul me-2" type="submit" disabled={loading}>
                    {
                        loading
                        ? <FaSpinner className="me-2"/>
                        : <FaSave className="me-2"/>
                    }
                    Guardar
                </Button>}
            formFields={formFields}
            formData={formData}
            handleSubmit={handleSubmit}
        />
    );
};

export default EditarComite;