import { format, toZonedTime } from 'date-fns-tz';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Button from 'react-bootstrap/Button';
import { FaSave, FaSpinner } from "react-icons/fa";
import { FaPenToSquare } from "react-icons/fa6";
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import SolicitudService from '../../services/SolicitudService';
import '../../styles/botones_textuales.css';
import '../../styles/modal.css';
import '../../styles/texto.css';
import { getMedicosOpciones, opcionesGes, opcionesSolicitudesComites, opcionesTiposSolicitud, opcionesUnidad } from "../Filtro";
import GenerarModal from "../GenerarModal";

function getFormattedDateTime(dateString, timeZone = 'America/Santiago') {
  const date = new Date(dateString || new Date());
  const zonedDate = toZonedTime(date, timeZone);
  return format(zonedDate, "yyyy-MM-dd", { timeZone });
}

const EditarSolicitud = ({ showModal, handleCloseModal, formDataOg, paciente }) => {
  // --- Variables ---
  const [formData, setFormData] = useState(formDataOg);

  // Auth y Services
  const { token, role} = useAuth();
  const solicitudService = useMemo(() => new SolicitudService(token), [token]);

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
  const resetForm = useCallback(() => {
    setFormData(formDataOg);  // Reset to the original form data
  }, [formDataOg]);

  // Input
  const handleChange = (e) => {
    const { name, value} = e.target;
    setFormData((prevData) => ({
        ...prevData,
        [name]: value,
    }));
  };

  useEffect(() => {
    if (showModal) {
        setFormData((prevData) => ({
            ...prevData,
            fechaActualizacion: getFormattedDateTime(),  // Aquí se autocompleta la fecha y hora en un solo campo
        }));
    }
  }, [showModal]);

  // handle para el cambio de tratante (sirve para evitar un bug en el select de tratante)
  const handleTratanteChange = (e) => {
    const { name, value, rut} = e.target;
    setFormData((prevData) => ({
        ...prevData,
        rutTratante: rut,
        [name]: value,
    }));
  };

  // useEffect(() => {
  //   // Simular carga de datos de la solicitud según el ID
  //   const solicitudEncontrada = data.find(item => item.id === id);
  //   setSolicitud(solicitudEncontrada);
  // }, [id, data]);

  // const handleSubmit = (event) => {
  //   event.preventDefault();
  //   // Aquí puedes agregar la lógica para enviar los datos editados al servidor
  //   // Por ejemplo, puedes hacer una solicitud HTTP (POST o PUT) para actualizar la solicitud
  //   console.log('Datos editados:', solicitud);
  //   // Redirigir a la página de detalles de la solicitud después de la edición
  //   navigate(`/solicitud/${id}`);
  // };

  // UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true)
    try {
        // acá comprobamos si el usuario puso como estado 'completado'
        
        if (formData.estado == 2) {
          formData.fechaCompletado = getFormattedDateTime();
        }
        
        const response = await solicitudService.updateSolicitud(formData.id, formData);
        if (response.data) {
          const solicitud = await solicitudService.getSolicitudById(formData.id);
          showNotification(NOTIFICATION_MESSAGES.SOLICITUD_EDIT_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
          handleCloseModal();
          navigate(`/solicitud/${formData.rutPaciente}/${formData.id}`, {
            state: { solicitud: solicitud.data, paciente },
            replace: true,
          });
        }
    } catch (error) {
      if (error.response) {
        if (error.response.status === 404) {
          showNotification(NOTIFICATION_MESSAGES.SOLICITUD_EDIT_UNKNOWN, NOTIFICATION_TYPES.WARN);
        } else {
          showNotification(NOTIFICATION_MESSAGES.SOLCITUD_EDIT_ERROR, NOTIFICATION_TYPES.ERROR);
        }
      } else if (error.request) {
        showNotification(NOTIFICATION_MESSAGES.REQUEST_ERROR, NOTIFICATION_TYPES.ERROR);
      }
    } finally {
        setLoading(false)
    }
};

  // Abrir/cerrar el modal
  useEffect(() => {
    if (!showModal) {
        resetForm();
    }
  }, [showModal, resetForm]);

  // Campos del formulario
  const formFields = [
    {
        type: 'text',
        id: 'rutPaciente',
        label: 'RUT Paciente',
        placeholder: 'Ingrese el RUT sin puntos y con guión',
        required: true,
        pattern: null,
        value: formData.rutPaciente,
        readOnly: true,
    },
    { type: 'separator' },
    {
        type: 'date',
        id: 'fechaSolicitud',
        label: 'Fecha de Emisión',
        required: true,
        value: formData.fechaSolicitud,
        onChange: handleChange,
        readOnly: true,
    },
    {
      type: 'buttonGroup',
      id: 'estado',
      label: 'Estado',
      options: opcionesSolicitudesComites,
      required: true,
      value: formData.estado,
      onChange: handleChange,
    },
    {
        type: 'select',
        id: 'especialidad',
        label: 'Especialidad',
        placeholder: 'Seleccione la especialidad',
        options: opcionesUnidad,
        required: true,
        defaultValue: { label: formData.espacialidad, value: formData.espacialidad },
        onChange: handleChange,
    },
    {
        type: 'select',
        id: 'tipo',
        label: 'Tipo',
        placeholder: 'Seleccione el tipo de solicitud',
        options: opcionesTiposSolicitud,
        required: true,
        defaultValue: { label: formData.tipo, value: formData.tipo },
        onChange: handleChange,
    },
    {
      type: 'date',
      id: 'fechaLimite',
      label: 'Fecha Límite',
      required: false,
      value: formData.fechaLimite,
      onChange: handleChange,
    },
    {
      type: 'textarea',
      id: 'observaciones',
      label: 'Observaciones',
      placeholder: 'Ingrese sus observaciones',
      required: false,
      value: formData.observaciones,
      onChange: handleChange,
    },
    {
      type: 'buttonGroup',
      id: 'ges',
      label: 'GES',
      options: opcionesGes,
      required: true,
      value: formData.ges,
      onChange: handleChange,
    },
    ...((role === "GESTOR" && formData.ticketId === "") ? [{
      type: "select",
      id: "nombreTratante",
      label: "Tratante",
      placeholder: "Seleccione el médico tratante",
      options: medicosOpciones,
      required: false,
      value: formData.nombreTratante,
      onChange: handleTratanteChange,
    }] : []),
    ...((role === "GESTOR" && formData.ticketId === "") ? [{
        type: 'text',
        id: 'rutTratante',
        label: 'RUT Tratante',
        placeholder: 'Ingrese el RUT sin puntos y con guión',
        required: false,
        pattern: "^\d{8}-[\dKk]$",
        value: formData.rutTratante,
        onChange: handleTratanteChange,
        readOnly: true,
    }] : []),
    { type: 'separator' },
    {
      type: 'textarea',
      id: 'comentarios',
      label: 'Comentarios',
      placeholder: 'Ingrese sus comentarios',
      required: false,
      value: formData.comentarios,
      onChange: handleChange,
    },
  ];

  return (
    <GenerarModal
        showModal={showModal}
        handleCloseModal={handleCloseModal}
        title={<div className="modal-azul"><FaPenToSquare className="me-2"/>Editar Solicitud</div>}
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

export default EditarSolicitud;
