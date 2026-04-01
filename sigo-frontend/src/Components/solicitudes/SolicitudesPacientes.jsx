import { React, useEffect, useMemo, useState } from "react";
import { Button } from "react-bootstrap";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { FaCheckCircle, FaMinusCircle, FaSpinner } from 'react-icons/fa';
import { FaFileCsv, FaHeart, FaHeartCirclePlus, FaHourglassHalf, FaTriangleExclamation } from "react-icons/fa6";
import { TbHexagonLetterGFilled } from "react-icons/tb";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../../auth/AuthContext";
import useSolicitud from "../../hooks/useSolicitud";
import ExportService from "../../services/DataExport";
import showNotification, {
  NOTIFICATION_MESSAGES,
  NOTIFICATION_TYPES,
} from "../../services/NotificationService";
import SolicitudService from "../../services/SolicitudService";
import '../../styles/texto.css';
import Filtro, { opcionesGes, opcionesSolicitudesComites, opcionesTiposSolicitud } from "../Filtro";
import GenerarTabla from "../GenerarTabla";
import Notification from "../Notification";
import SolicitudModal from "./SolicitudModal";

function formatDateToInput(dateStr) {
  // Convert format "dd/mm/yyyy" to "yyyy-mm-dd"
  if (!dateStr) return "";
  const [day, month, year] = dateStr.split("/");
  return `${year}-${month}-${day}`;
}

export const obtenerIcono = (estado) => {
  switch (estado) {
    case 0:
      return <FaTriangleExclamation style={{ color: "#FF5E57" }} />;
    case 1:
      return <FaHourglassHalf style={{ color: "#FFA84C" }} />;
    case 2:
      return <FaCheckCircle style={{ color: "#2AC5B3" }} />;
    case 3:
      return <FaMinusCircle style={{ color: "#0D1B2A" }} />;
    default:
      return null; // Maneja cualquier caso inesperado
  }
};

export const SolicitudesPacientes = () => {
  // --- Variables ---
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(null);
  const { token, role, rutTratante, pacientesAsignados} = useAuth(); // Usa el hook del contexto
  const { handleShowSolicitud } = useSolicitud();
  const [downloading, setDownloading] = useState(false);

  const solicitudService = useMemo(() => new SolicitudService(token), [token]);

  const handleOpenModal = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

  // Listado pacientes con llamado a la API
  const [solicitudes, setSolicitudes] = useState([]);
  const [filtroRut, setFiltroRut] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroFechaInicio, setFiltroFechaInicio] = useState("");
  const [filtroFechaFin, setFiltroFechaFin] = useState("");
  const [filtroGes, setFiltroGes] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [solicitudesFiltradas, setSolicitudesFiltradas] = useState([]);

  // --- Funciones y Hooks ---
  // Fetch de comités
  const fetchSolicitudes = async () => {
    try {
      const solicitudService = new SolicitudService(token);
      let response;
      if (role === "GESTOR" || role === "LECTOR") {
        // Si es gestor o lector, obtener todos los pacientes
        response = await solicitudService.getAllSolicitudes();
      } else if (role === "MEDICO") {
        response = await solicitudService.getSolicitudesPacientesAsignados(rutTratante, pacientesAsignados);
      } else {
        console.log("Rol de usuario no reconocido.");
      }
      setSolicitudes(response.data);
      setSolicitudesFiltradas(response.data); // Inicialmente, mostrar todos los Tickets
    } catch (error) {
      console.error(error);
      setError(
        "No se pueden obtener las solicitudese en este momento. Inténtalo de nuevo más tarde."
      );
    }
  };
  useEffect(() => {
    fetchSolicitudes();
  }, [token, solicitudService, setError]);

  // Filtro
  useEffect(() => {
    const normalizeString = (str) =>
      str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const filtradas = solicitudes.filter((solicitud) => {
      const filtroPorRut = solicitud.rutPaciente
        .toLowerCase()
        .startsWith(filtroRut.toLowerCase());
      const filtroPorTipo = filtroTipo
        ? solicitud.tipo === filtroTipo
        : true;
      const filtroPorGes =
      filtroGes.length > 0
        ? filtroGes.includes(solicitud.ges)
        : true;
      const filtroPorEstado =
      filtroEstado.length > 0
        ? filtroEstado.includes(solicitud.estado)
        : true;

      // Filtrado por rango de fechas
      const filtroPorFecha =
        filtroFechaInicio && filtroFechaFin
          ? formatDateToInput(solicitud.fechaSolicitud) >= filtroFechaInicio &&
            formatDateToInput(solicitud.fechaSolicitud) <= filtroFechaFin
          : true;

      return (
        filtroPorRut &&
        filtroPorTipo &&
        filtroPorFecha &&
        filtroPorGes &&
        filtroPorEstado
      );
    });

    setSolicitudesFiltradas(filtradas);
  }, [
    filtroRut,
    filtroTipo,
    filtroTipo,
    filtroFechaInicio,
    filtroFechaFin,
    filtroGes,
    filtroEstado,
    solicitudes,
  ]);

  const camposFiltro = [
    {
      id: "rut",
      label: "RUT",
      type: "text",
      value: filtroRut,
      onChange: (e) => setFiltroRut(e.target.value),
      placeholder: "Ingrese un RUT sin puntos y con guión",
    },
    {
      id: "tipo",
      label: "Tipo",
      type: "select",
      value: filtroTipo,
      onChange: (value) => setFiltroTipo(value),
      placeholder: "Seleccione un tipo",
      options: opcionesTiposSolicitud,
    },
    {
      id: "fechaInicio",
      label: "Desde",
      type: "date",
      value: filtroFechaInicio,
      onChange: (e) => setFiltroFechaInicio(e.target.value),
      placeholder: "Seleccione la fecha de inicio",
      par: "fecha",
    },
    {
      id: "fechaFin",
      label: "Hasta",
      type: "date",
      value: filtroFechaFin,
      onChange: (e) => setFiltroFechaFin(e.target.value),
      placeholder: "Seleccione la fecha de fin",
      par: "fecha",
    },
    {
      id: "ges",
      label: "GES",
      type: "buttonGroup",
      value: filtroGes,
      onChange: (values) => setFiltroGes(values),
      options: opcionesGes,
    },
    {
      id: "estado",
      label: "Estado",
      type: "buttonGroup",
      value: filtroEstado,
      onChange: (values) => setFiltroEstado(values),
      options: opcionesSolicitudesComites,
    },
  ];

  const handleBuscar = (e) => {
    e.preventDefault();
  };

  const handleReset = () => {
    setFiltroRut("");
    setFiltroTipo("");
    setFiltroFechaInicio("");
    setFiltroFechaFin("");
    setFiltroGes("")
    setFiltroEstado("");
  };

  // Exportar csv de Solicitudes
  const ExportarSolicitudes = async () => {
    const exportService = new ExportService(token);
    setDownloading(true)

    var fechaInicio = filtroFechaInicio;
    var fechaFin = filtroFechaFin;

    if (fechaInicio === "") {
      fechaInicio = new Date("1950-01-01").toISOString().slice(-24, -14);
    }

    if (fechaFin === "") {
      fechaFin = new Date().toISOString().slice(-24, -14);
    }

    try {
      const response = await exportService.ExportarSolicitudes(
        fechaInicio,
        fechaFin
      );

      // Verifica si la respuesta es correcta, si no envia el error correspondiente
      if (response.status === 200) {
        showNotification(
          NOTIFICATION_MESSAGES.SOLICITUD_DONWLOAD_SUCCESS,
          NOTIFICATION_TYPES.SUCCESS
        );
        // Crear un Blob para el PDF
        const url = window.URL.createObjectURL(new Blob([response.data]));

        const nombreArchivo = `Solicitudes.csv`;
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", nombreArchivo);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      }
    } catch (error) {
      if (error.code === "ERR_BAD_REQUEST") {
        showNotification(
          NOTIFICATION_MESSAGES.SOLICITUD_DONWLOAD_DATE_ERROR,
          NOTIFICATION_TYPES.ERROR
        );
      } else {
        showNotification(
          NOTIFICATION_MESSAGES.SOLICITUD_DONWLOAD_ERROR,
          NOTIFICATION_TYPES.ERROR
        );
      }
    } finally {
      setDownloading(false)
    }
  };

  // GenerarTabla
  const columnas = [
    { titulo: "RUT", campo: "rutPaciente" },
    {
      titulo: 'Tipo',
      campo: (fila) => (
        <div style={{ textAlign: 'justify' }}>
          {fila.tipo}
        </div>
      )
    },
    {
      titulo: "Emisión",
      campo: (fila) => fila.fechaSolicitud,
      campo2: "fechaSolicitud",
    },
    {
      titulo: "",
      campo: (fila) => (
        fila.ges === 1
        ? <TbHexagonLetterGFilled style={{ color: "#FF5E57" }} />
        : <></>
      ),
      campo2: "ges"
    },
    {
      titulo: "Límite",
      campo: (fila) => fila.fechaLimite,
      campo2: "fechaLimite",
    },
    {
      titulo: "",
      campo: (fila) => obtenerIcono(fila.estado),
      campo2: "estado",
    },
  ];

  // --- Render ---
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
          <h2 className="txt-title" style={{ color: "#FF5E57" }}>
            <FaHeart className="me-2" />
            Solicitudes
          </h2>
          <GenerarTabla
            columnas={columnas}
            datos={solicitudesFiltradas}
            ordenInicial={{ columna: "fechaSolicitud", direccion: "desc" }}
            handleRowClick={(fila) =>
              handleShowSolicitud(fila.rutPaciente, fila.id)
            }
            paginador="paginador-rojo"
          />
          {error && <Notification errorCode={503} />}
        </div>
      </div>

      <div className="contenedor-flotantes-der">
      {(role !== "LECTOR" && role !== "MEDICO") && (
        <>
          <OverlayTrigger
            placement="left"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Emitir solicitud</Tooltip>}
          >
            <Button
              className="btn-central btn-rojo"
              onClick={handleOpenModal}
            >
              <FaHeartCirclePlus size={32} />
            </Button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="left"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Descargar solicitudes</Tooltip>}
          >
            <Button
              onClick={ExportarSolicitudes}
              className="btn-flotante btn-1 btn-rojo"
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

      <SolicitudModal
        showModal={showModal}
        handleCloseModal={handleCloseModal}
        fetchSolicitudes={fetchSolicitudes}
      />
    </div>
  );
};

export default SolicitudesPacientes;
