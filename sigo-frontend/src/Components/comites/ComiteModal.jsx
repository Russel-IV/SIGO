import { format, toZonedTime } from 'date-fns-tz';
import React, { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { FaFileCirclePlus } from "react-icons/fa6";
import { useAuth } from "../../auth/AuthContext";
import usePerfilPaciente from "../../hooks/usePerfilPaciente";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import PacienteService from "../../services/PacienteService";
import TicketService from "../../services/TicketService";
import '../../styles/botones_textuales.css';
import "../../styles/modal.css";
import { getMedicosOpciones, opcionesUnidad } from "../Filtro";
import GenerarModal from "../GenerarModal";

function getFormattedDateTime(dateString, timeZone = 'America/Santiago') {
  const date = new Date(dateString || new Date());
  const zonedDate = toZonedTime(date, timeZone);
  return format(zonedDate, "dd/MM/yyyy", { timeZone });
}

function formatDateToInput(dateStr) {
  // Convert format "dd/mm/yyyy" to "yyyy-mm-dd"
  if (!dateStr) return '';
  const [day, month, year] = dateStr.split('/');
  return `${year}-${month}-${day}`;
}

const ComiteModal = ({ showModal, handleCloseModal, rutFijo, fetchComites }) => {
  // --- Variables ---
  const [formData, setformData] = useState({
    rutPaciente: rutFijo || "",
    solicitudes: [],
    estado: 0,
    unidad: "",
    fechaPresentacion: "",
    fechaLimite: "",
    nombreTratante: "",
    rutTratante: "",
    ecog: 0,
    respuesta: "",
    participantes: [],
  });

  // Auth y Services
  const { token } = useAuth();
  const ticketService = useMemo(() => new TicketService(token), [token]);
  const pacienteService = useMemo(() => new PacienteService(token), [token]);
  const { handleShowProfile } = usePerfilPaciente();

  const [loading, setLoading] = useState(false); // Para bloquear el botón de envío y evitar múltiples envíos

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

  const resetForm = useCallback(() => {
    setformData({
      rutPaciente: rutFijo || "",
      solicitudes: [],
      estado: 0,
      unidad: "",
      fechaPresentacion: "",
      fechaLimite: "",
      nombreTratante: "",
      rutTratante: "",
      ecog: 0,
      respuesta: "",
      participantes: [],
    });
  }, [rutFijo]);

  useEffect(() => {
    if (showModal) {
        const currentDateTime = getFormattedDateTime();  // Obtiene la fecha y hora actual en formato yyyy-MM-dd HH:mm
        setformData((prevData) => ({
            ...prevData,
            fechaPresentacion: formatDateToInput(currentDateTime),  // Aquí se autocompleta la fecha y hora en un solo campo
        }));
    } else {
        resetForm();
    }
  }, [showModal, resetForm]);

  useEffect(() => {
    if (rutFijo) {
      setformData((prevData) => ({
        ...prevData,
        rutPaciente: rutFijo,
      }));
    }
  }, [rutFijo]);

  // Input
  const handleChange = (e) => {
    const { name, value, rut} = e.target;

      /*Hubo un problema con las fechas, si seleccionabas un tratante y después modificabas la fecha de presentanción, el rut se indefinia y no se guardaba
      Actualmente la fecha se envia con formato dd/MM/YYYY, por lo tanto, al tratar de mandarlo como YYYY-MM-DD la wea a estado generando problemas
      */
      if(name == 'nombreTratante') {
        setformData((prevData) => ({
          ...prevData,
          rutTratante: rut,
          [name]: value,
        }));
      }else {
        setformData((prevData) => ({
          ...prevData,
          [name]: value,
        }));
      }
      
  };

  // POST
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const participantesArray =
      typeof formData.participantes === "string"
        ? formData.participantes.split(",").map((part) => part.trim())
        : [];

    const updatedFormData = {
      ...formData,
      //fechaPresentacion: formatDateToInput(formData.fechaPresentacion),
      participantes: participantesArray,
      
    };


    try {
      const response = await ticketService.saveTicket(updatedFormData);

      //Si la creación del comité es exitoso, entonces cambiamos el estado del paciente a 'diagnostico'
      await pacienteService.updatePacienteEstado(formData.rutPaciente, {
        etapa: 1, 
      });

      if (response.data) {
        const pacienteResponse = await pacienteService.getPacienteByRut(
          updatedFormData.rutPaciente
        );
        const paciente = pacienteResponse.data;

        showNotification(NOTIFICATION_MESSAGES.COMITE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
        handleCloseModal();
        handleShowProfile(paciente);
        fetchComites();

        // window.location.reload() //Para que se vea el nuevo estado del paciente: NO ME FUNCIONA
      }
    } catch (error) {
      if (error.response) {
        if (error.response.status === 403) {
          showNotification(NOTIFICATION_MESSAGES.COMITE_FALLECIDO, NOTIFICATION_TYPES.WARN);
        } else {
          showNotification(NOTIFICATION_MESSAGES.COMITE_ERROR, NOTIFICATION_TYPES.ERROR);
        }
      } else if (error.request) {
        showNotification(NOTIFICATION_MESSAGES.REQUEST_ERROR, NOTIFICATION_TYPES.ERROR);
      }
    } finally {
      setLoading(false);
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
    { type: "text", id: "rutPaciente", label: "RUT Paciente", placeholder: "Ingrese el RUT sin puntos y con guión", required: true, readOnly:!!rutFijo ? true : false, pattern: "^d{8}-[dKk]$", value: formData.rutPaciente, onChange: !!rutFijo ? null : handleChange,},
    { type: 'separator' },
    { type: "date", id: "fechaPresentacion", label: "Fecha de Presentación", required: true, value: formData.fechaPresentacion, onChange: handleChange },
    { type: "select", id: "unidad", label: "Unidad", placeholder: "Seleccione la unidad", options: opcionesUnidad, required: true, value: formData.unidad, onChange: handleChange },
    { type: 'separator' },
    { type: "select", id: "nombreTratante", label: "Tratante", placeholder: "Seleccione el médico tratante", options: medicosOpciones, required: true, value: formData.nombreTratante, onChange: handleChange },
    { type: "text", id: "rutTratante", label: "RUT Tratante", placeholder: "El RUT se carga al seleccionar el tratante", required: true, readOnly: true, pattern: "^d{8}-[dKk]$", value: formData.rutTratante, onChange: handleChange }
  ];

  // --- Renderizado ---
  return (
    <>
      <GenerarModal
        showModal={showModal}
        handleCloseModal={handleCloseModal}
        title={
          <div className="modal-naranjo">
            <FaFileCirclePlus className="me-2" />
            Agendar Comité
          </div>
        }
        submitButton={
          <Button
            className="btn-textual btn-naranjo me-2"
            type="submit"
            disabled={loading}
          >
            <FaFileCirclePlus className="me-2" />
            Agendar
          </Button>
        }
        formFields={formFields}
        formData={formData}
        handleSubmit={handleSubmit}
      />
    </>
  );
};

export default ComiteModal;
