import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import React, { useCallback, useEffect, useState } from "react";
import { Button } from 'react-bootstrap';
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { FaCheckCircle, FaRegCircle, FaSpinner } from "react-icons/fa";
import { FaFile, FaFileCirclePlus, FaFileCsv } from "react-icons/fa6";
import { useAuth } from "../../auth/AuthContext";
import useTicketComite from "../../hooks/useTicketComite";
import ExportService from "../../services/DataExport";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import TicketService from "../../services/TicketService";
import '../../styles/botones_colores.css';
import '../../styles/botones_flotantes.css';
import '../../styles/texto.css';
import Filtro, { getMedicosOpciones, opcionesEstadosComites, opcionesUnidad } from "../Filtro";
import GenerarTabla from "../GenerarTabla";
import ComiteModal from "./ComiteModal";

function formatDateToInput(dateStr) {
  // Convert format "dd/mm/yyyy" to "yyyy-mm-dd"
  if (!dateStr) return '';
  const [day, month, year] = dateStr.split('/');
  return `${year}-${month}-${day}`;
}


export const ComitesPacientes = () => {
  // --- Variables ---
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(null);
  const { token, role, rutTratante } = useAuth(); // Usa el hook del contexto
  const { handleShowComite } = useTicketComite();
  const [downloading, setDownloading] = useState(false);

  // Listado pacientes con llamado a la API
  const [tickets, setTickets] = useState([]);
  const [filtroRut, setFiltroRut] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroUnidad, setFiltroUnidad] = useState("");
  const [filtroFechaInicio, setFiltroFechaInicio] = useState("");
  const [filtroFechaFin, setFiltroFechaFin] = useState("");
  const [filtroTratante, setFiltroTratante] = useState("");
  const [ticketsFiltrados, setTicketsFiltrados] = useState([]);

  const handleOpenModal = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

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

  const fetchComites = useCallback(async () => {
    try {
      const ticketService = new TicketService(token);
      let response;
      if (role === 'GESTOR' || role === 'LECTOR') {
        // Si es gestor o lector, obtener todos los pacientes
        response = await ticketService.getAllTickets();
      } else if (role === "MEDICO") {
        response = await ticketService.getTicketsByTratante(rutTratante);
        console.log(response.data)
      } else {
        console.log('Rol de usuario no reconocido.');
      }
      setTickets(response.data);
      setTicketsFiltrados(response.data); // Inicialmente, mostrar todos los Tickets
    } catch (error) {
      console.error(error);
      setError('No se pueden obtener los tickets en este momento. Inténtalo de nuevo más tarde.');
    }
  }, [token, setError]);
  
  useEffect(() => {
    fetchComites();
  }, [fetchComites]);

  // Filtro
  useEffect(() => {
    const normalizeString = (str) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  
    const filtrados = tickets.filter((ticket) => {
      const filtroPorRut = ticket.rutPaciente.toLowerCase().startsWith(filtroRut.toLowerCase());
      const filtroPorEstado = filtroEstado.length > 0 ? filtroEstado.includes(ticket.estado) : true;
      const filtroPorUnidad = filtroUnidad ? ticket.unidad === filtroUnidad : true;
      
      // Filtrado por rango de fechas
      const filtroPorFecha = (filtroFechaInicio && filtroFechaFin)
        ? (formatDateToInput(ticket.fechaPresentacion) >= filtroFechaInicio && formatDateToInput(ticket.fechaPresentacion) <= filtroFechaFin)
        : true;
  
      const filtroPorTratante = normalizeString(ticket.nombreTratante).toLowerCase().includes(filtroTratante.toLowerCase());
  
      return filtroPorRut && filtroPorEstado && filtroPorUnidad && filtroPorFecha && filtroPorTratante;
    });
  
    setTicketsFiltrados(filtrados);
  }, [filtroRut, filtroEstado, filtroUnidad, filtroFechaInicio, filtroFechaFin, filtroTratante, tickets]);
  

  const camposFiltro = [
    {
      id: 'rut',
      label: 'RUT',
      type: 'text',
      value: filtroRut,
      onChange: e => setFiltroRut(e.target.value),
      placeholder: 'Ingrese un RUT sin puntos y con guión'
    },
    {
      id: 'unidad',
      label: 'Unidad',
      type: 'select',
      value: filtroUnidad,
      onChange: (value) => setFiltroUnidad(value),
      placeholder: 'Seleccione una unidad',
      options: opcionesUnidad,
    },
    {
      id: 'fechaInicio',
      label: 'Desde',
      type: 'date',
      value: filtroFechaInicio,
      onChange: e => setFiltroFechaInicio(e.target.value),
      par: 'fecha',
    },
    {
      id: 'fechaFin',
      label:  'Hasta',
      type: 'date',
      value: filtroFechaFin,
      onChange: e => setFiltroFechaFin(e.target.value),
      par: 'fecha',
    },
    {
      id: 'tratante',
      label: 'Tratante',
      type: 'select',
      value: filtroTratante,
      onChange: (value) => setFiltroTratante(value),
      placeholder: 'Seleccione un tratante',
      options: medicosOpciones,
    },
    {
      id: 'estado',
      label: 'Estado',
      type: 'buttonGroup',
      value: filtroEstado,
      onChange: (values) => setFiltroEstado(values),
      options: opcionesEstadosComites
    }
  ];

  const handleBuscar = (e) => {
    e.preventDefault();
  };

  const handleReset = () => {
    setFiltroRut('');
    setFiltroEstado('');
    setFiltroUnidad('');
    setFiltroFechaInicio('');
    setFiltroFechaFin('')
    setFiltroTratante('');
  };


  //Exportar tickets de pacientes
  const ExportarTickets = async () => {
    const exportService = new ExportService(token);
    setDownloading(true)

    var fechaInicio = filtroFechaInicio;
    var fechaFin = filtroFechaFin;

    if(fechaInicio === ""){
      fechaInicio = new Date("1950-01-01").toISOString().slice(-24, -14);
    }

    if(fechaFin === ""){
      fechaFin = new Date().toISOString().slice(-24, -14);
    }

    try {
      const response = await exportService.ExportarTickets(fechaInicio, fechaFin);

      // Verifica si la respuesta es correcta, si no envia el error correspondiente
      if (response.status === 200) {
        showNotification(NOTIFICATION_MESSAGES.COMITE_DONWLOAD_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
        // Crear un Blob para el PDF
        const url = window.URL.createObjectURL(new Blob([response.data]));

        const nombreArchivo = `Tickets.csv`;
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', nombreArchivo);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      }
    } catch (error) {
      if (error.code === 'ERR_BAD_REQUEST') {
        showNotification(NOTIFICATION_MESSAGES.COMITE_DONWLOAD_DATE_ERROR, NOTIFICATION_TYPES.ERROR);
      }else{
        showNotification(NOTIFICATION_MESSAGES.COMITE_DONWLOAD_ERROR, NOTIFICATION_TYPES.ERROR);
      }
    } finally {
      setDownloading(false)
    }
  };

  // GenerarTabla
  const columnas = [
    { titulo: 'RUT', campo: 'rutPaciente' },
    {
      titulo: 'Unidad',
      campo: (fila) => (
        <div style={{ textAlign: 'justify' }}>
          {fila.unidad}
        </div>
      )
    },
    {
      titulo: 'Fecha',
      campo: (fila) => (
        fila.fechaPresentacion
      ),
      campo2: 'fechaPresentacion'
    },
    {
      titulo: 'Tratante',
      campo: (fila) => (
        <div style={{ textAlign: 'justify' }}>
          {fila.nombreTratante}
        </div>
      )
    },
    {
      titulo: '',
      campo: (fila) => (
        fila.estado === 0
        ? <FaRegCircle style={{ color: '#2AC5B3' }} />
        : <FaCheckCircle style={{ color: '#2AC5B3' }} />
      ),
      campo2: 'estado'
    },
  ];

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-md-4">
          <Filtro
            campos={camposFiltro}
            onBuscar={handleBuscar}
            onReset={handleReset}
          />
        </div>
        <div className="col-md-8">
          <h2 className="txt-title" style={{ color: '#FFA84C' }}>
            <FaFile className="me-2" />Comités Oncológicos
          </h2>
          <GenerarTabla
            columnas={columnas}
            datos={ticketsFiltrados}
            ordenInicial={{ columna: 'fechaPresentacion', direccion: 'desc' }}
            handleRowClick={(fila) => handleShowComite(fila.rutPaciente, fila.id)}
            paginador="paginador-naranjo"
          />
          {/* {error && <Notification errorCode={503} />} */}
        </div>
      </div>

    <div className="contenedor-flotantes-der">
      {(role !== "LECTOR" && role !== "MEDICO") && (
        <>
          <OverlayTrigger
            placement="left"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Agendar comité</Tooltip>}
          >
            <Button
              className="btn-central btn-naranjo"
              onClick={handleOpenModal}
            >
              <FaFileCirclePlus size={32} />
            </Button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="left"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Descargar comités</Tooltip>}
          >
            <Button
              onClick={ExportarTickets}
              className="btn-flotante btn-1 btn-naranjo"
              disabled={downloading}
            >
              {
                downloading
                ? <FaSpinner size={24} />
                : <FaFileCsv size={24} />
              }
            </Button>
          </OverlayTrigger>
        </>
      )}
    </div>

      <ComiteModal
        showModal={showModal}
        handleCloseModal={handleCloseModal}
      />
    </div>
  );
};

export default ComitesPacientes;
