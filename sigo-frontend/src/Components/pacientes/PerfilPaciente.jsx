import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, ButtonGroup } from "react-bootstrap";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { FaCheckCircle, FaFemale, FaFileDownload, FaMale, FaMinusCircle, FaPlus, FaRegCircle, FaTrash } from "react-icons/fa";
import { FaCalendar, FaCalendarPlus, FaDove, FaFile, FaFileCirclePlus, FaFilePdf, FaGear, FaHeart, FaHeartCirclePlus, FaHourglassHalf, FaMagnifyingGlass, FaMagnifyingGlassPlus, FaPenToSquare, FaRoute, FaTriangleExclamation } from "react-icons/fa6";
import { TbHexagonLetterDFilled, TbHexagonLetterGFilled, TbHexagonLetterS, TbHexagonLetterT, TbHexagonLetterTFilled } from "react-icons/tb";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import useSolicitud from "../../hooks/useSolicitud";
import useTicketComite from "../../hooks/useTicketComite";
import BitacoraService from "../../services/BitacoraService";
import FileService from "../../services/FileService";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import PacienteService from '../../services/PacienteService';
import SolicitudService from "../../services/SolicitudService";
import TicketService from "../../services/TicketService";
import '../../styles/botones_colores.css';
import '../../styles/botones_flotantes.css';
import '../../styles/botones_iconos.css';
import '../../styles/botones_textuales.css';
import '../../styles/botones_toggle.css';
import '../../styles/notificaciones.css';
import '../../styles/perfil.css';
import '../../styles/texto.css';
import ComiteModal from '../comites/ComiteModal';
import Display from '../Display';
import GenerarModal, { useModal } from '../GenerarModal';
import GenerarTabla, { calcularEdad } from '../GenerarTabla';
import { downloadFile, openFileInNewTab } from '../solicitudes/SolicitudFiles';
import SolicitudModal from '../solicitudes/SolicitudModal';
import Timeline from '../Timeline';
import BitacoraModal from "./BitacoraModal";
import BitacoraModalEdit from "./BitacoraModalEdit";
import DefuncionModal from './DefuncionModal';
import DiagnosticoModal from "./DiagnosticoModal";
import EditarPerfilPaciente from "./EditarPerfilPaciente";
import EliminarDiagnostico from "./EliminarDiagnostico";

const PerfilPaciente = (tablaInicial) => {
  // --- Variables ---
  // Hooks
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = location;
  const { token, role } = useAuth();

  const { user } = location.state || {};

  // Services
  const fileService = useMemo(() => new FileService(token), [token]);
  const solicitudService = useMemo(() => new SolicitudService(token), [token]);
  const ticketService = useMemo(() => new TicketService(token), [token]);
  const pacienteService = useMemo(() => new PacienteService(token), [token]);
  const bitacoraService = useMemo(() => new BitacoraService(token), [token]);
  const { handleShowComite } = useTicketComite();
  const { handleShowSolicitud } = useSolicitud();

  // Otras
  const [loading, setLoading] = useState(false);
  const [fileData, setFileData] = useState([]);
  const [downloadingFiles, setDownloadingFiles] = useState({});
  const [solicitudesDetails, setSolicitudesDetails] = useState([]);
  const [ticketsDetails, setTicketsDetails] = useState([]);

  // Variable en la que se guardan todas las bitacoras
  const [bitacoras, setBitacoras] = useState([]);
  const [bitacorasAux, setBitacorasAux] = useState([]); //ultimos 15 días
  
  const [activeTable, setActiveTable] = useState('rutaoncologica');
  const [pacienteActual, setPacienteActual] = useState(null);
  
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
    defuncion: false,
    editar: false,
    eliminar: false,
    diagnostico: false,
    eliminar_diagnostico: false,
    comite: false,
    solicitud: false,
    bitacora: false,
    editar_bitacora: false,
    eliminar_bitacora: false,
  });

  const handleOpenDefuncion = () => toggleModal('defuncion', true);
  const handleCloseDefuncion = () => toggleModal('defuncion', false);

  const handleOpenEditar = () => toggleModal('editar', true);
  const handleCloseEditar = () => toggleModal('editar', false);

  const handleOpenEliminar = () => toggleModal('eliminar', true);
  const handleCloseEliminar = () => toggleModal('eliminar', false);

  const handleOpenDiagnostico = () => toggleModal('diagnostico', true);
  const handleCloseDiagnostico = () => toggleModal('diagnostico', false);

  const [selectedCie10, setSelectedCie10] = useState(null);
  const handleOpenEliminarDiagnostico = (cie10) => {
    setSelectedCie10(cie10)
    toggleModal('eliminar_diagnostico', true)
  };
  const handleCloseEliminarDiagnostico = () => toggleModal('eliminar_diagnostico', false);

  const handleOpenComite = () => toggleModal('comite', true);
  const handleCloseComite = () => toggleModal('comite', false);

  const handleOpenSolicitud = () => toggleModal('solicitud', true);
  const handleCloseSolicitud = () => toggleModal('solicitud', false);

  const handleOpenBitacora = () => toggleModal('bitacora', true);
  const handleCloseBitacora = () => toggleModal('bitacora', false);

  //Variable que guarda una sola bitacora.
  const [selectedBitacora, setSelectedBitacora] = useState(null);

  const handleOpenEditarBitacora = (bitacora) => {
    setSelectedBitacora(bitacora);
    toggleModal('editar_bitacora', true);
  };
  const handleCloseEditarBitacora = () => {
    setSelectedBitacora(null);
    toggleModal('editar_bitacora', false);
  };

  const [bitacoraId, setBitacoraId] = useState(null);
  const handleOpenEliminarBitacora = (id) => {
    setBitacoraId(id);
    toggleModal('eliminar_bitacora', true);
  };
  const handleCloseEliminarBitacora = () => {
    setBitacoraId(null);
    toggleModal('eliminar_bitacora', false);
  };

  // --- Funciones y Hooks ---
  
  /* Función para obtener los síntomas de un paciente en base a sus bitacoras */
  const renderTable = () => {
    switch (activeTable) {
      case 'solicitudes':
        return (
          <GenerarTabla
            columnas={columnasSolicitudes}
            datos={solicitudesDetails}
            ordenInicial={{ columna: 'fechaSolicitud', direccion: 'desc' }}
            handleRowClick={(fila) => handleShowSolicitud(fila.rutPaciente, fila.id)}
            filasPorPagina={-1}
          />
        );
      case 'comites':
        return (
          <GenerarTabla
            columnas={columnasComites}
            datos={ticketsDetails}
            ordenInicial={{ columna: 'fechaPresentacion', direccion: 'desc' }}
            handleRowClick={(fila) => handleShowComite(fila.rutPaciente, fila.id)}
            filasPorPagina={-1}
          />
        );
      case 'bitacoras':
        return (
          <GenerarTabla
            columnas={columnasBitacoras}
            datos={bitacoras}
            ordenInicial={{ columna: 'fechaPresentacion', direccion: 'desc' }}
            filasPorPagina={-1}
          />
        );
      case 'diagnosticos':
        return (
          <GenerarTabla
            columnas={columnasDiagnosticos}
            datos={pacienteActual.diagnosticos}
            ordenInicial={{ columna: 'fechaPresentacion', direccion: 'desc' }}
            filasPorPagina={-1}
          />
        );
      case 'rutaoncologica':
        return pacienteActual && pacienteActual.etapa !== undefined ? (
          <Timeline
            initialPhase={0} // o el estado inicial que desees
            paciente={pacienteActual}
            ticketsDetails={ticketsDetails}
            solicitudesDetails={solicitudesDetails}
            diagnosticos={pacienteActual.diagnosticos}
          />
        ) : (
          <p>Cargando datos de la ruta oncológica</p>
        );
      default:
        return null;
    }
  };

  useEffect(() => {
    if (state?.successMessage) {
      navigate('/profile', {
        state: { user: state.user, solicitudes: state.solicitudes, tickets: state.tickets, successMessage: null },
        replace: true,
      });
    }
  }, [state, navigate]);

  // Fetch Paciente
  useEffect(() => {
    const fetchPaciente = async () => {
      try {
        const response = await pacienteService.getPacienteByRut(user.rut);
        setPacienteActual(response.data);
      } catch (error) {
        console.error("Error al obtener los datos del paciente:", error);
      }
    };
    fetchPaciente();
  }, [user.rut, pacienteService]);

  // Fetch Solicitudes
  const fetchSolicitudes = useCallback(() => {
    solicitudService
      .getSolicitudesByRut(user.rut)
      .then((response) => setSolicitudesDetails(response.data))
      .catch((error) => console.error("Error fetching file data:", error));
  }, [solicitudService, user?.rut]);
  
  useEffect(() => {
    if (user?.rut) {
      fetchSolicitudes();
    }
  }, [fetchSolicitudes, user?.rut]);

  // Fetch Comités
  const fetchComites = useCallback(() => {
    ticketService
      .getTicketsByRut(user.rut)
      .then((response) => setTicketsDetails(response.data))
      .catch((error) => console.error("Error fetching comites data:", error));
  }, [ticketService, user?.rut]); // Only changes if `ticketService` or `user.rut` changes
  
  useEffect(() => {
    if (user?.rut) {
      fetchComites();
    }
  }, [fetchComites, user?.rut ]);

  // Fetch Bitácoras
  const fetchBitacoras = useCallback(() => {
    bitacoraService
      .getBitacorasByRut(user.rut)
      .then((response) => setBitacoras(response.data))
      .catch((error) => console.error("Error fetching bitacora data:", error));
  }, [bitacoraService, user?.rut]); // Dependencies for the useCallback
  
  useEffect(() => {
    if (user?.rut) {
      fetchBitacoras();
    }
  }, [fetchBitacoras, user?.rut]);

  // Fetch Bitácoras Auxiliar: Esto es termporal, solo para hacer testing. Borrar después
  /*
  const fetchBitacorasAux = () => {
    axios.get('http://127.0.0.1:5000/api/bitacoras/89012345-6')
    .then((response) => setBitacorasAux(response.data))
    .catch((error) => console.error("Error fetching bitacora aux data:", error));
  }
  useEffect(() => {
    fetchBitacorasAux();
  },[]);
  */


  const handleDeleteBitacora = async (event) => {
    event.preventDefault();  // Prevenir el comportamiento por defecto del formulario
    try {
      setLoading(true);
      await bitacoraService.deleteBitacoraById(bitacoraId);
      showNotification(NOTIFICATION_MESSAGES.BITACORA_DELETE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
      // Actualiza el estado después de eliminar
      setBitacoras((prevBitacoras) => prevBitacoras.filter((bitacora) => bitacora.id !== bitacoraId));
    } catch (error) {
      showNotification(NOTIFICATION_MESSAGES.BITACORA_DELETE_ERROR, NOTIFICATION_TYPES.ERROR);
    } finally {
      setLoading(false);
      handleCloseEliminarBitacora();
    }
  };

  // PDF's
  useEffect(() => {
    if (user?.rut) {
      fileService
        .getFilesByRut(user.rut)
        .then((response) => setFileData(response.data))
        .catch((error) => console.error("Error fetching file data:", error));
    }
  }, [fileService, user?.rut]);
  const handleDownloadFile = (solicitudId, filename) => {
    downloadFile(token, user?.rut, solicitudId, filename, setDownloadingFiles);
  };
  const handleOpenFileInNewTab = (solicitudId) => {
    openFileInNewTab(token, user?.rut, solicitudId);
  };

  // GenerarTabla
  const obtenerIcono = (estado) => {
    switch (estado) {
      case 0:
          return <FaTriangleExclamation style={{ color: '#FF5E57' }} />;
      case 1:
          return <FaHourglassHalf style={{ color: '#FFA84C' }} />;
      case 2:
          return <FaCheckCircle style={{ color: '#2AC5B3' }} />;
      case 3:
          return <FaMinusCircle style={{ color: '#0D1B2A' }} />;
      default:
          return null; // Maneja cualquier caso inesperado
      }
  };

  const columnasSolicitudes = [
    {
      titulo: 'Tipo',
      campo: (fila) => (
        <div style={{ textAlign: 'justify' }}>
          {fila.tipo}
        </div>
      )
    },
    {
        titulo: 'Emisión',
        campo: (fila) => (
            fila.fechaSolicitud
        ),
        campo2: 'fechaSolicitud'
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
      titulo: '',
      campo: (fila) => {
        const archivosRelacionados = fileData.filter(file => file.solicitudId === fila.id);
        const isDisabled = archivosRelacionados.length === 0;
    
        return (
          <div style={{ whiteSpace: 'nowrap' }}>
            <FaFilePdf
              className={`icon-azul me-2 ${isDisabled ? 'icon-disabled' : ''}`}
              onClick={!isDisabled ? () => handleOpenFileInNewTab(fila.id, archivosRelacionados[0]?.filename) : null}
              style={isDisabled ? { pointerEvents: "none" } : { cursor: "pointer" }}
            />
            <FaFileDownload
              className={`icon-azul ${isDisabled ? 'icon-disabled' : ''}`}
              onClick={!isDisabled ? () => handleDownloadFile(fila.id, archivosRelacionados[0]?.filename) : null}
              style={isDisabled ? { pointerEvents: "none" } : { cursor: "pointer" }}
            />
          </div>
        );
      }
    },
    {
        titulo: '',
        campo: (fila) => (
            obtenerIcono(fila.estado)
        ),
        campo2: 'estado'
    },
  ];

  const columnasComites = [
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
    { titulo: 'Tratante', campo: 'nombreTratante' },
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

  const columnasBitacoras = [
    {
      titulo: 'Fecha',
      campo: (fila) => fila.fecha
    },
    {
      titulo: 'Observación',
      campo: (fila) => (
        <div style={{ textAlign: 'justify' }}>
          {fila.observacion }
        </div>
      )
    },
    {
      titulo: '',
      campo: (fila) => (
        <div style={{ whiteSpace: 'nowrap' }}>
          <FaPenToSquare
            className={`icon-azul me-2 ${role === "LECTOR" ? "disabled-icon" : ""}`}
            onClick={role !== "LECTOR" ? () => handleOpenEditarBitacora(fila) : null} // Solo permite clic si no es LECTOR
            style={{ cursor: role === "LECTOR" ? "not-allowed" : "pointer" }} // Cambia el cursor
          />
          <FaTrash
            className={`icon-rojo ${role === "LECTOR" ? "disabled-icon" : ""}`}
            onClick={role !== "LECTOR" ? () => handleOpenEliminarBitacora(fila.id) : null} // Solo permite clic si no es LECTOR
            style={{ cursor: role === "LECTOR" ? "not-allowed" : "pointer" }} // Cambia el cursor
          />
        </div>
      )
    }
  ];

  const columnasDiagnosticos = [
    {
      titulo: 'Fecha',
      campo: (fila) => fila.fecha
    },
    {
      titulo: 'CIE-10',
      campo: 'cie10',
    },
    {
      titulo: '',
      campo: (fila) => (
        <FaTrash
          className={`icon-rojo ${role === "LECTOR" ? "disabled-icon" : ""}`}
          onClick={role !== "LECTOR" ? () => handleOpenEliminarDiagnostico(fila.cie10) : null}
          style={{ cursor: role === "LECTOR" ? "not-allowed" : "pointer" }}
        />
      )
    }
  ];

  const parseFecha = (fechaStr) => {
    const partes = fechaStr.split(/[\s/:]+/); // Divide por espacios, dos puntos o barra
    const dia = parseInt(partes[0], 10);
    const mes = parseInt(partes[1], 10) - 1; // Los meses en JavaScript van de 0 a 11
    const anio = parseInt(partes[2], 10);
    
    return new Date(anio, mes, dia); // Crea el objeto Date solo con año, mes y día
  };

  const getSintomas = useMemo(() => {

    const sintomas_detectados = [];
    // Definimos la fecha actual y la fecha límite (15 días atrás)
    const fechaActual = new Date();
    const fechaLimite = new Date(fechaActual);
    fechaLimite.setDate(fechaActual.getDate() - 15); // Resta 15 días
    const bitacorasRecientes = bitacoras.filter(bitacora => {
      const fechaBitacora = parseFecha(bitacora.fecha); // Convierte la fecha de la bitácora
      return fechaBitacora >= fechaLimite; // Verifica si la fecha es mayor o igual a la fecha límite
    });
    if (bitacorasRecientes.length > 0) {
      bitacorasRecientes.forEach((bitacora) => {
        // Verificamos que no sea null
        if (bitacora['sintomas'] !== null) {
          bitacora['sintomas'].forEach((sintoma) => {
            if (!sintomas_detectados.includes(sintoma)) {
              sintomas_detectados.push(sintoma+" ");
            }
          });
        }
      });
    } else {
      return -1;
    }
    
    return sintomas_detectados;
  }, [bitacoras]);  // Solo se recalcula cuando cambian las bitacoras

  //Esta función deberia ejecutarse cada vez que se agregan o eliminan las bitacoras.

  const getPAES = useMemo(() => {
    // Definimos la fecha actual y la fecha límite (15 días atrás)
    const fechaActual = new Date();
    const fechaLimite = new Date(fechaActual);
    fechaLimite.setDate(fechaActual.getDate() - 15); // Resta 15 días
    // Creamos un mapa que servirá como contador de palabras
    let mapa = new Map([
      ['alerta', 0],
      ['inspirado', 0],
      ['determinado', 0],
      ['atento', 0],
      ['activo', 0],
      ['asustado', 0],
      ['nervioso', 0],
      ['inquieto', 0],
      ['irritable', 0],
      ['avergonzado', 0]
    ]);

    // Filtrar las bitácoras para obtener solo las de los últimos 15 días
    const bitacorasRecientes = bitacoras.filter(bitacora => {
      const fechaBitacora = parseFecha(bitacora.fecha); // Convierte la fecha de la bitácora
      return fechaBitacora >= fechaLimite; // Verifica si la fecha es mayor o igual a la fecha límite
    });
    if (bitacorasRecientes.length > 0) {
      // Iterar sobre las bitácoras filtradas
      bitacorasRecientes.forEach((bitacora) => {
        if (bitacora['panas'] !== null) {
          for (const termino of bitacora['panas']){
            // Sumamos en el contador
            mapa.set(termino, mapa.get(termino) + 1);
          }
        } else {
          console.log('la lista de "panas" está vacía o es null');
        }
      });

      let puntajePA = 0;
      let puntajeNA = 0;

      for (const [key, value] of mapa) {
        if (['alerta', 'inspirado', 'determinado', 'atento', 'activo'].includes(key)) {
          puntajePA += value;
        } else if (['asustado', 'nervioso', 'inquieto', 'irritable', 'avergonzado'].includes(key)) {
          puntajeNA += value;
        }
      }

      return `Puntaje PA: ${puntajePA}   Puntaje NA: ${puntajeNA}`;
    } else {
      return -1;
    }
  }, [bitacoras]);

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-md-4">
          <h2 className='txt-title' style={{ color: pacienteActual?.estado === 1 ? "#FF5E57" : "#3484D9" }}>
            {pacienteActual?.estado === 1 && (
              <FaDove style={{ color: "#FF5E57" }} className='me-2' />
            )}
            {pacienteActual?.nombres} {pacienteActual?.apellidos}
            {pacienteActual?.ges && (
              <TbHexagonLetterGFilled className='ms-2' style={{ color: "#FF5E57" }} />
            )}
          </h2>
          {/* Datos Demográficos */}
          <Display
            formFields={[
              {
                type: "text",
                id: "rut",
                label: "Datos",
                labelColor: "azul",
                value: pacienteActual?.rut,
                tooltip: "RUT",
              },
              {
                type: "text",
                id: "fechaNacimiento",
                value: pacienteActual?.fechaNacimiento,
                tooltip: "Fecha de Nacimiento",
                par: true
              },
              {
                type: "text",
                id: "fechaIngreso",
                value: pacienteActual?.fechaIngreso,
                tooltip: "Fecha de Registro",
                par: true
              },
              {
                type: "text",
                id: "edad",
                value: calcularEdad(pacienteActual?.fechaNacimiento) + " año(s)",
                tooltip: "Edad",
                par: true
              },
              {
                type: "text",
                id: "sexo",
                value: pacienteActual?.sexo === 1
                  ? <div><FaFemale className="me-2" />Femenino</div>
                  : <div><FaMale className="me-2" />Masculino</div>,
                tooltip: "Sexo",
                par: true
              },
              {
                type: "text",
                id: "telefono",
                value: pacienteActual?.telefono,
                tooltip: "Teléfono(s) de Contacto",
              },
              {
                type: "text",
                id: "ges",
                label: "Resumen",
                labelColor: "azul",
                value: pacienteActual?.ges
                ? <div style={{ color: "#FF5E57" }}><TbHexagonLetterGFilled className="me-2" />{pacienteActual.ges}</div>
                : "-",
                tooltip: "GES",
              },
              {
                type: "text",
                id: "etapa",
                value: <div style={{ color: "#8774A3" }}>
                  {pacienteActual?.etapa === 0
                    ? <div><TbHexagonLetterT className='me-2'/>Tamizaje</div>
                    : pacienteActual?.etapa === 1
                      ? <div><TbHexagonLetterDFilled className='me-2'/>Diagnóstico</div>
                      : pacienteActual?.etapa === 2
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
                value: pacienteActual?.diagnosticos.length > 0
                ? <div style={{ color: "#2AC5B3" }}>
                  {pacienteActual.diagnosticos
                    .map(diagnostico => `${diagnostico.cie10}`)
                    .join(", ")}
                  </div>
                : "S/D",
                tooltip: "Diagnósticos CIE-10",
                par: true
              },
              {
                type: "textarea",
                id: "historia",
                value: pacienteActual?.historia.join("\n"),
                tooltip: "Historia"
              },
              {
                /* Sección para el estado fisíco emocional
                Consideraciones: toda la logica de cómo se calcula el valor de 'value' está en la funcion 'getPAES'
                */
                type: "text",
                id: "EstadoEmocional",
                value: getPAES === -1
                  ? "-"
                  : <div style={{ color: "#3484D9" }}>
                      {getPAES}
                    </div>,
                tooltip: "Estado emocional"
              },
              {
                /* Sección para los síntomas detectados
                */
                type: "text",
                id: "Sintomas",
                value: getSintomas === -1
                  ? "-"
                  : <div style={{ color: "#3484D9" }}>
                      {getSintomas}
                    </div>,
                tooltip: "Síntomas detectados"
              },
            ]}
          />
        </div>
        
        <div className="col-md-8">
          {/* Toggles */}
          <div>
            <ButtonGroup className="button-group mb-4">
              <Button
                onClick={() => setActiveTable('diagnosticos')}
                className={`tgl tgl-celeste ${activeTable === 'diagnosticos' ? 'active' : ''}`}
                aria-pressed={activeTable === 'diagnosticos'}
              >
                <FaMagnifyingGlass className='me-2' />Diagnósticos
              </Button>
              <Button
                onClick={() => setActiveTable('comites')}
                className={`tgl tgl-naranjo ${activeTable === 'comites' ? 'active' : ''}`}
                aria-pressed={activeTable === 'comites'}
              >
                <FaFile className='me-2' />Comités
              </Button>
              <Button
                onClick={() => setActiveTable('solicitudes')}
                className={`tgl tgl-rojo ${activeTable === 'solicitudes' ? 'active' : ''}`}
                aria-pressed={activeTable === 'solicitudes'}
              >
                <FaHeart className='me-2' />Solicitudes
              </Button>
              <Button
                onClick={() => setActiveTable('bitacoras')}
                className={`tgl tgl-azul ${activeTable === 'bitacoras' ? 'active' : ''}`}
                aria-pressed={activeTable === 'bitacoras'}
              >
                <FaCalendar className='me-2' />Bitácoras
              </Button>
              <Button
                onClick={() => setActiveTable('rutaoncologica')}
                className={`tgl tgl-morado ${activeTable === 'rutaoncologica' ? 'active' : ''}`}
                aria-pressed={activeTable === 'rutaoncologica'}
              >
                <FaRoute className='me-2' />Ruta Oncológica
              </Button>
            </ButtonGroup>
            {renderTable()}
          </div>

          {/* Botones izquierdos */}
          <div className="contenedor-flotantes-izq">
          {role !== "LECTOR" && (
            <>
              <Button className="btn-central btn-azul" onClick={toggleButtonsIzq} disabled={role === "LECTOR"}>
                <FaGear size={32}/>
              </Button>
              <OverlayTrigger
                placement="right"
                trigger={["hover","focus"]}
                overlay={<Tooltip id="tooltip-create">Editar perfil</Tooltip>}
              >
                <Button disabled={pacienteActual?.estado === 1} onClick={handleOpenEditar} className={`btn-orbital ${isOpenIzq ? 'open' : ''} btn-1 btn-azul`}>
                  <FaPenToSquare size={24} />
                </Button>
              </OverlayTrigger>
              <OverlayTrigger
                placement="right"
                trigger={["hover","focus"]}
                overlay={<Tooltip id="tooltip-create">
                  {pacienteActual?.estado === 0
                    ? "Registrar defunción"
                    : "Revertir defunción"
                  }
                  
                </Tooltip>}
              >
                <Button className={`btn-orbital ${isOpenIzq ? 'open' : ''} btn-2 btn-rojo`} onClick={handleOpenDefuncion}>
                  <FaDove size={24} />
                </Button>
              </OverlayTrigger>
            </>
          )}
          </div>

          {/* Botones derechos */}
          <div className="contenedor-flotantes-der">
          {role !== "LECTOR" && (
            <>
              <Button className="btn-central btn-verde" onClick={toggleButtonsDer} disabled={role === "LECTOR"}>
                <FaPlus size={32}/>
              </Button>
              <OverlayTrigger
                placement="left"
                trigger={["hover","focus"]}
                overlay={<Tooltip id="tooltip-create">Emitir solicitud ambulatoria</Tooltip>}
              >
                <Button disabled={pacienteActual?.estado === 1} onClick={handleOpenSolicitud} className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-2 btn-rojo`}><FaHeartCirclePlus size={24} /></Button>
              </OverlayTrigger>
              <OverlayTrigger
                placement="left"
                trigger={["hover","focus"]}
                overlay={<Tooltip id="tooltip-create">Agendar comité</Tooltip>}
              >
                <Button disabled={pacienteActual?.estado === 1 || role === "MEDICO" } onClick={handleOpenComite} className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-3 btn-naranjo`}><FaFileCirclePlus size={24} /></Button>
              </OverlayTrigger>
              <OverlayTrigger
                placement="left"
                trigger={["hover","focus"]}
                overlay={<Tooltip id="tooltip-create">Registrar bitácora</Tooltip>}
              >
                <Button disabled={pacienteActual?.estado === 1} onClick={handleOpenBitacora} className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-1 btn-azul`}><FaCalendarPlus size={24} /></Button>
              </OverlayTrigger>
              <OverlayTrigger
                placement="left"
                trigger={["hover","focus"]}
                overlay={<Tooltip id="tooltip-create">Añadir diagnóstico</Tooltip>}
              >
                <Button disabled={pacienteActual?.estado === 1} onClick={handleOpenDiagnostico} className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-4 btn-verde`}><FaMagnifyingGlassPlus size={24} /></Button>
              </OverlayTrigger>
            </>
          )}
          </div>

          {/* Defunción */}
          <DefuncionModal
            showModal={modals.defuncion}
            handleCloseModal={handleCloseDefuncion}
            pacienteActual={pacienteActual}
            setPacienteActual={setPacienteActual}
          />

          {/* Editar */}
          <EditarPerfilPaciente
            showModal={modals.editar}
            handleCloseModal={handleCloseEditar}
            pacienteActual={pacienteActual}
          />

          {/* Diagnosticos */}
          <DiagnosticoModal
            showModal={modals.diagnostico}
            handleCloseModal={handleCloseDiagnostico}
            rutFijo={pacienteActual?.rut}
            paciente={pacienteActual}
            ges={pacienteActual?.ges}
          />
          <EliminarDiagnostico
            showModal={modals.eliminar_diagnostico}
            handleCloseModal={handleCloseEliminarDiagnostico}
            rutFijo={pacienteActual?.rut}
            paciente={pacienteActual}
            selectedCie10={selectedCie10}
          />

          {/* Solicitud */}
          <SolicitudModal
            showModal={modals.solicitud}
            handleCloseModal={handleCloseSolicitud}
            rutFijo={pacienteActual?.rut}
            fetchSolicitudes={fetchSolicitudes}
            ges={pacienteActual?.ges}
          />

          {/* Comité */}
          <ComiteModal
            showModal={modals.comite}
            handleCloseModal={handleCloseComite}
            rutFijo={pacienteActual?.rut}
            fetchComites={fetchComites}
          />

          {/* Bitácora */}
          <BitacoraModal
            showModal={modals.bitacora}
            handleCloseModal={handleCloseBitacora}
            rutFijo={pacienteActual?.rut}
            fetchBitacoras={fetchBitacoras}
          />
          <BitacoraModalEdit
            showModalBitacoraEdit={modals.editar_bitacora}
            handleCloseModalBitacoraEdit={handleCloseEditarBitacora}
            rut={user?.rut}
            token={token}
            fetchBitacoras={fetchBitacoras}
            bitacora={selectedBitacora}
          />
          <GenerarModal
            showModal={modals.eliminar_bitacora}
            handleCloseModal={handleCloseEliminarBitacora}
            title={<div className="modal-rojo"><FaTrash className="me-2" />Eliminar Bitácora</div>}
            submitButton={
              <Button className="btn-textual btn-rojo me-2" type="submit" disabled={loading}>
                <FaTrash className="me-2"/>{loading ? "Eliminando..." : "Eliminar"}
              </Button>
            }
            bodyText={"Se requiere confirmación para eliminar la bitácora definitivamente. Esta acción es irreversible."}
            handleSubmit={handleDeleteBitacora}
          />
        </div>
      </div>
    </div>
  );
};

export default PerfilPaciente;