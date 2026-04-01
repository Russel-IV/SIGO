import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "react-bootstrap";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { FaCheckCircle, FaFemale, FaFileAlt, FaMale, FaRegCircle, FaSpinner, FaTools, FaTrash } from "react-icons/fa";
import { FaDove, FaGear, FaHeart, FaHeartCirclePlus, FaPenToSquare, FaPerson } from "react-icons/fa6";
import { TbHexagonLetterDFilled, TbHexagonLetterGFilled, TbHexagonLetterS, TbHexagonLetterT, TbHexagonLetterTFilled } from "react-icons/tb";
import { useLocation } from "react-router-dom";
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from "../../auth/AuthContext";
import usePerfilPaciente from '../../hooks/usePerfilPaciente';
import useSolicitud from "../../hooks/useSolicitud";
import DataExportService from "../../services/DataExportService";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import SolicitudService from "../../services/SolicitudService";
import '../../styles/botones_colores.css';
import '../../styles/botones_flotantes.css';
import '../../styles/texto.css';
import "../../styles/TicketDetail.css";
import Display from "../Display";
import { useModal } from "../GenerarModal";
import GenerarTabla, { calcularEdad } from "../GenerarTabla";
import { obtenerIcono } from "../solicitudes/SolicitudesPacientes";
import SolicitudModal from "../solicitudes/SolicitudModal";
import EditarComite from "./EditarComite";
import EliminarComite from "./EliminarComite";

const TicketDetail = () => {
  // --- Variables ---
  const location = useLocation();
  const [generatingA, setGeneratingA] = useState(false);

  // Auth y Hooks
  const { token, role, rutTratante } = useAuth();
  const { handleShowProfile } = usePerfilPaciente();
  const { handleShowSolicitud } = useSolicitud();

  // Otras
  const [ticket, setTicket] = useState(null);
  const [paciente, setPaciente] = useState(null);
  const [solicitudes, setSolicitudes] = useState([]);

  // Manejo de botones
  const [isOpenIzq, setIsOpenIzq] = useState(false);
  const [isOpenDer, setIsOpenDer] = useState(false);
  const toggleButtonsIzq = () => {
    setIsOpenIzq(!isOpenIzq);
  };
  const toggleButtonsDer = () => {
    setIsOpenDer(!isOpenDer);
  };
  
  // Manejo de modales
  const { modals, toggleModal } = useModal({
    editar: false,
    eliminar: false,
    solicitud: false,
    borrar_luego: false,
  });

  const handleOpenEditar = () => toggleModal('editar', true);
  const handleCloseEditar = () => toggleModal('editar', false);

  const handleOpenEliminar = () => toggleModal('eliminar', true);
  const handleCloseEliminar = () => toggleModal('eliminar', false);
  
  const handleOpenSolicitud = () => toggleModal('solicitud', true);
  const handleCloseSolicitud = () => toggleModal('solicitud', false);

  const handleOpenBorrarLuego = () => toggleModal('borrar_luego', true);
  const handleCloseBorrarLuego = () => toggleModal('borrar_luego', false);

  // --- Funciones y Hooks ---
  // fetch solicitudes asociadas al ticket
 // Fetch Solicitudes
  const solicitudService = useMemo(() => new SolicitudService(token), [token]);
  const fetchSolicitudes = useCallback(() => {
    solicitudService
      .getSolicitudByTicketId(ticket.id)
      .then((response) => setSolicitudes(response.data))
      .catch((error) => console.error("Error fetching file data:", error));
  }, [solicitudService, ticket?.id]);

  useEffect(() => {
    if (ticket?.id) {
      fetchSolicitudes();
    }
  }, [fetchSolicitudes, ticket?.id]);

  // Al abrir un comité desde una tabla
  useEffect(() => {
    if (location.state?.ticket && location.state?.paciente) {
      setTicket(location.state.ticket);
      setPaciente(location.state.paciente);
    }
  }, [location.state]);

  // Para obtener las solicitudes del ticket
  useEffect(() => {
    if (ticket?.solicitudes.length > 0) {
      fetchSolicitudes(); // Llama a fetchSolicitudes cuando el ticket esté disponible
    }
  }, [ticket]); // Solo escucha cambios en ticket

  if (!ticket) {
    return <div>Ticket no encontrado.</div>;
  }

  const showPerfil = () => {
    handleShowProfile(paciente);
  };

  // Funcion para generar el pdf con acta del comité
  const generarActa = async () => {
    const exportService = new DataExportService(token);
    setGeneratingA(true)
    
    try {
      const response = await exportService.generarActaComite(ticket.id);
      // Verifica si la respuesta es correcta
      if (response.status === 200) {
        showNotification(NOTIFICATION_MESSAGES.COMITE_ACTA_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
        // Crear un Blob para el PDF
        const url = window.URL.createObjectURL(new Blob([response.data]));

        // Crea el nombre del archivo usando los nombres y apellidos del paciente
        const nombreArchivo = `${paciente.nombres}_${paciente.apellidos}_${paciente.rut}.pdf`;

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', nombreArchivo);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      }
    } catch (error) {
      console.error('Error al generar el acta:', error);
      showNotification(NOTIFICATION_MESSAGES.COMITE_ACTA_ERROR, NOTIFICATION_TYPES.ERROR);
    } finally {
      setGeneratingA(false)
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="txt-title" style={{ color: '#3484D9' }}>Comité Oncológico</h2>
      <div className="row">
        <div className="col-md-4">
          <Display
            formFields={[
              {
                type: "text",
                id: "rut",
                label: "Paciente",
                labelColor: "azul",
                value: ticket.rutPaciente,
                tooltip: "RUT"
              },
              {
                type: "text",
                id: "nombre",
                value: paciente?.estado === 0
                  ? paciente?.nombres + " " + paciente?.apellidos
                  : <div className="txt-rojo"><FaDove className="me-2" />{paciente?.nombres + " " + paciente?.apellidos}</div>,
                tooltip: "Nombre",
              },
              {
                type: "text",
                id: "edad",
                value: calcularEdad(paciente?.fechaNacimiento) + " año(s)",
                tooltip: "Edad",
                par: true
              },
              {
                type: "text",
                id: "sexo",
                value: paciente?.sexo === 1
                  ? <div><FaFemale className="me-2" />Femenino</div>
                  : <div><FaMale className="me-2" />Masculino</div>,
                tooltip: "Sexo",
                par: true
              },
              {
                type: "text",
                id: "ges",
                value: paciente?.ges.length > 0
                ? <div style={{ color: "#FF5E57" }}><TbHexagonLetterGFilled className="me-2" />{paciente.ges}</div>
                : "-",
                tooltip: "GES",
              },
              {
                type: "text",
                id: "etapa",
                value: <div style={{ color: "#8774A3" }}>
                  {paciente.etapa === 0
                    ? <div><TbHexagonLetterT className='me-2'/>Tamizaje</div>
                    : paciente.etapa === 1
                      ? <div><TbHexagonLetterDFilled className='me-2'/>Diagnóstico</div>
                      : paciente.etapa === 2
                        ? <div><TbHexagonLetterTFilled className='me-2'/>Tratamiento</div>
                        : <div><TbHexagonLetterS className='me-2'/>Seguimiento</div>
                    }
                  </div>,
                tooltip: "Etapa",
                par: true
              },
              {
                type: "text",
                id: "diagnosticos",
                value:
                  <span>
                    {paciente.diagnosticos.length > 0
                      ? <div style={{ color: "#2AC5B3" }}>
                      {paciente.diagnosticos
                        .map(diagnostico => `${diagnostico.cie10}`)
                        .join(", ")}
                      </div>
                      : "S/D"}
                  </span>,
                tooltip: "Diagnósticos CIE-10",
                par: true
              },
              {
                type: "textarea",
                id: "historia",
                value: paciente?.historia.join("\n"),
                tooltip: "Historia"
              },
            ]}
          />
        </div>

        <div className="col-md-4">
          <Display
            formFields={[
              {
                type: "text",
                id: "fechaPresentacion",
                label: "Detalles",
                labelColor: "azul",
                value: ticket.fechaPresentacion,
                tooltip: "Fecha de Presentación",
              },
              {
                type: "text",
                id: "estado",
                value: ticket.estado === 1
                  ? <span className="txt-verde">Completado<FaCheckCircle className="ms-2"/></span>
                  : <span className="txt-verde">Incompleto<FaRegCircle className="ms-2"/></span>,
                tooltip: "Estado",
              },
              {
                type: "text",
                id: "unidad",
                value: ticket.unidad,
                tooltip: "Unidad",
              },
              {
                type: "text",
                id: "tratante",
                value: ticket.nombreTratante,
                tooltip: "Tratante",
              },
              {
                type: "textarea",
                id: "participantes",
                value: ticket.participantes.join(", "),
                tooltip: "Participantes",
              },
            ]}
          />
        </div>
        
        <div className="col-md-4">
          <Display
            formFields={[
              {
                type: "text",
                id: "ecog",
                label: "Respuesta",
                labelColor: "azul",
                value: "ECOG " + ticket.ecog,
                tooltip: "ECOG",
                side: "left",
              },
              {
                type: "textarea",
                id: "respuesta",
                value: ticket.respuesta,
                tooltip: "Respuesta",
                side: "left",
              },
            ]}
          />
        </div>
      </div>

      <div className="mt-5">
        <h2 className="txt-title txt-rojo"><FaHeart className="me-2" />Solicitudes</h2>
        <GenerarTabla
          columnas={[
            { titulo: "RUT", campo: "rutPaciente" },
            { titulo: "Tipo", campo: "tipo" },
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
          ]}
          datos={solicitudes}
          ordenInicial={{ columna: 'fechaSolicitud', direccion: 'desc' }}
          handleRowClick={(fila) => handleShowSolicitud(fila.rutPaciente, fila.id)}
          filasPorPagina={-1}
        />
      </div>

      {/* Botones izquierdos */}
      <div className="contenedor-flotantes-izq">
      {role === "GESTOR" && (
        <>
          <Button className="btn-central btn-azul" onClick={toggleButtonsIzq} disabled={role === "LECTOR"}>
            <FaGear size={32}/>
          </Button>
          <OverlayTrigger
            placement="right"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Editar comité</Tooltip>}
          >
            <Button className={`btn-orbital ${isOpenIzq ? 'open' : ''} btn-1 btn-azul`} onClick={handleOpenEditar}>
              <FaPenToSquare size={24} />
            </Button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="right"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Eliminar comité</Tooltip>}
          >
            <Button className={`btn-orbital ${isOpenIzq ? 'open' : ''} btn-2 btn-rojo`} onClick={handleOpenEliminar}>
              <FaTrash size={24} />
            </Button>
          </OverlayTrigger>
        </>
      )}
    </div>

      {/* Botones derechos */}
      <div className="contenedor-flotantes-der">
        {(role === "GESTOR") && (
          <>
            <Button className="btn-central btn-naranjo" onClick={toggleButtonsDer}>
              <FaTools size={32} />
            </Button>
            <OverlayTrigger
              placement="left"
              trigger={["hover", "focus"]}
              overlay={<Tooltip id="tooltip-create">Emitir solicitud</Tooltip>}
            >
              <Button
                disabled={paciente?.estado === 1}
                className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-2 btn-rojo`}
                onClick={handleOpenSolicitud}
              >
                <FaHeartCirclePlus size={24} />
              </Button>
            </OverlayTrigger>
            <OverlayTrigger
              placement="left"
              trigger={["hover", "focus"]}
              overlay={<Tooltip id="tooltip-create">Ir a perfil del paciente</Tooltip>}
            >
              <Button
                className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-3 btn-verde`}
                onClick={showPerfil}
              >
                <FaPerson size={24} />
              </Button>
            </OverlayTrigger>
            <OverlayTrigger
              placement="left"
              trigger={["hover", "focus"]}
              overlay={<Tooltip id="tooltip-create">Generar acta</Tooltip>}
            >
              <Button
                className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-1 btn-naranjo`}
                onClick={generarActa}
                disabled={generatingA}
              >
                {
                  generatingA
                    ? <FaSpinner size={24} />
                    : <FaFileAlt size={24} />
                }
              </Button>
            </OverlayTrigger>
          </>
        )}

        {(role === "MEDICO" && rutTratante === ticket?.rutTratante) && (
          <>
            <Button className="btn-central btn-naranjo" onClick={toggleButtonsDer}>
              <FaTools size={32} />
            </Button>
            <OverlayTrigger
              placement="left"
              trigger={["hover", "focus"]}
              overlay={<Tooltip id="tooltip-create">Emitir solicitud</Tooltip>}
            >
              <Button
                disabled={paciente?.estado === 1}
                className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-1 btn-rojo`}
                onClick={handleOpenSolicitud}
              >
                <FaHeartCirclePlus size={24} />
              </Button>
            </OverlayTrigger>
            <OverlayTrigger
              placement="left"
              trigger={["hover", "focus"]}
              overlay={<Tooltip id="tooltip-create">Ir a perfil del paciente</Tooltip>}
            >
              <Button
                className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-2 btn-verde`}
                onClick={showPerfil}
              >
                <FaPerson size={24} />
              </Button>
            </OverlayTrigger>
          </>
        )}
      </div>


      <EditarComite
        showModal={modals.editar}
        handleCloseModal={handleCloseEditar}
        // fetchComites={fetchComites}
        formDataOg={ticket}
        paciente={paciente}
      />

      <EliminarComite
        showModal={modals.eliminar}
        handleCloseModal={handleCloseEliminar}
        comiteId={ticket.id}
      />

      <SolicitudModal
        showModal={modals.solicitud}
        handleCloseModal={handleCloseSolicitud}
        rutFijo={paciente?.rut}
        ticketIdFijo={ticket?.id}
        ticketUnidad={ticket?.unidad}
      />
    </div>
  );
};

export default TicketDetail;
