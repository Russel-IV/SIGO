import React, { useEffect, useState } from 'react';
import { Button } from "react-bootstrap";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { FaCheckCircle, FaFemale, FaMale, FaMinusCircle, FaTools, FaTrash } from "react-icons/fa";
import { FaDove, FaFile, FaFileArrowDown, FaFilePdf, FaGear, FaHourglassHalf, FaPenToSquare, FaPerson, FaTriangleExclamation } from "react-icons/fa6";
import { TbHexagonLetterDFilled, TbHexagonLetterGFilled, TbHexagonLetterS, TbHexagonLetterT, TbHexagonLetterTFilled } from "react-icons/tb";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from "../../auth/AuthContext";
import usePerfilPaciente from '../../hooks/usePerfilPaciente';
import useTicketComite from '../../hooks/useTicketComite';
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import SistemaDDService from '../../services/SistemaDatosDemograficosService'; //Subsistema
import TicketService from '../../services/TicketService';
import '../../styles/botones_colores.css';
import '../../styles/botones_flotantes.css';
import '../../styles/texto.css';
import "../../styles/TicketDetail.css";
import Display from "../Display";
import { useModal } from "../GenerarModal";
import { calcularEdad } from "../GenerarTabla";
import EditarSolicitud from './EditarSolicitud';
import EliminarSolicitud from './EliminarSolicitud';
import SubirArchivo from './SubirArchivo';
// import { openFileInNewTab, downloadFile } from './SolicitudFiles';
import FileService from '../../services/FileService';
import SistemaImg from '../../services/SistemaImageneologiaService'; //Subsistema
import SistemaLab from '../../services/SistemaLaboratorioService';

export const obtenerIcono = (estado) => {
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
      return null;
    }
};

const PerfilSolicitud = ({ data }) => {
  // --- Variables ---
  const { id } = useParams();
  const location = useLocation();
  const [solicitud, setSolicitud] = useState(null);
  const [paciente, setPaciente] = useState(null);
  const [ticket, setTicket] = useState(null);
  const navigate = useNavigate();

  // Settings
  const [settings, setSettings] = useState({});
  const [examenes, setExamenes] = useState([]); // imageneologia
  const [examenesLab, setExamenesLab] = useState([]); // laboratorio
  const [errorExamenes, setErrorExamenes] = useState(false);
  const [errorExamenesLab, setErrorExamenesLab] = useState(false);
  const [examenLabSeleccionado, setexamenLabSeleccionado] = useState(null);

  // Auth y Services
  const { token, role, rutTratante } = useAuth();
  const { handleShowProfile } = usePerfilPaciente();
  const { handleShowComite } = useTicketComite();
  const sistemaDDService = new SistemaDDService(); // Reemplazar luego por el que corresponda
  const sistemaImg = new SistemaImg(token);
  const sistemaLab = new SistemaLab(token);
  const fileService = new FileService(token);

  // Subida de PDF's
  const [imagenSeleccionada, setImagenSeleccionada] = useState(null);
  const [listaImagenes, setListaImagenes] = useState([]);



  // Fetch de los settings
  const fetchExamenes = async () => {
    try {
      const response = (await sistemaImg.getRutas());
      console.log('sex',solicitud?.rutPaciente);
      const examenes = (await sistemaImg.getExamenes(response.rutaEndpoint, response.rutaExamenes, paciente?.rut)); // Retorna una lista de objetos-examenes
      setExamenes(examenes);
      console.log(examenes);
      setErrorExamenes(false);
      // showNotification(NOTIFICATION_MESSAGES.PACIENTE_RESULTADOS_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
    } catch (error){
      console.log(error);
      setExamenes([]);
      setErrorExamenes(true);
      // showNotification(NOTIFICATION_MESSAGES.PACIENTE_RESULTADOS_ERROR, NOTIFICATION_TYPES.ERROR);
    }
  };

  const fetchExamenesLab = async () => {
    try {
      const response = (await sistemaLab.getRutas());
      const examenesLab = (await sistemaLab.getExamenes(response.rutaEndpoint, response.rutaExamenes, paciente?.rut)); // Retorna una lista de objetos-examenes
      setExamenesLab(examenesLab);
      console.log('lab', examenesLab);
      setErrorExamenesLab(false);
      // showNotification(NOTIFICATION_MESSAGES.PACIENTE_RESULTADOS_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
    } catch (error){
      console.log(error);
      setExamenesLab([]);
      setErrorExamenesLab(true);
      // showNotification(NOTIFICATION_MESSAGES.PACIENTE_RESULTADOS_ERROR, NOTIFICATION_TYPES.ERROR);
    }
  };

  const fetchImagenes = async () => {
    try {
      const response = (await fileService.getFilesByRut(solicitud?.rutPaciente)).data;
      setListaImagenes(response);
    } catch (error) {
      console.log(error);
    }
  };
  
  
  useEffect(() => {
    if (solicitud && paciente) {
      fetchExamenes();
      fetchExamenesLab();
      fetchImagenes();
    }
  }, [solicitud, paciente]);
  

  // Mapeando los exámenes para el React-Select, si hay datos
  const optionsExamenes = examenes.length > 0
  ? examenes.map((examen, index) => ({
      value: examen.enlace_descarga,  // Enlace de descarga como valor
      label: `Vista previa ${index + 1}`,   // Texto de cada opción
    }))
  : [];

  const optionsExamenesLab = examenesLab.length > 0
  ? examenesLab.map((examen, index) => ({
      value: examen.enlace_descarga,  // Enlace de descarga como valor
      label: `Vista previa ${index + 1}`,   // Texto de cada opción
    }))
  : [];

  const showPerfil = () => {
    handleShowProfile(paciente);
  };
  const showComite = () => {
    handleShowComite(paciente?.rut, solicitud?.ticketId);
  };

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

    subirarvhivo: false,
  });

  const handleOpenEditar = () => toggleModal('editar', true);
  const handleCloseEditar = () => toggleModal('editar', false);

  const handleOpenEliminar = () => toggleModal('eliminar', true);
  const handleCloseEliminar = () => toggleModal('eliminar', false);

  const handleOpenSubirarchivo = () => toggleModal('subirarchivo', true);
  const handleCloseSubirarchivo = () => toggleModal('subirarchivo', false);

  // --- Funciones y Hooks ---
  // Funcion para traer la solicitud y el paciente
  useEffect(() => {
    const fetchTicket = async (solicitudId) => {
      try {
        const ticketService = new TicketService(token);
        const response = await ticketService.findTicketByIdSolicitud(solicitudId);
        setTicket(response.data);
      } catch (error) {
        console.error("Error fetching ticket:", error);
      }
    };
    if (location.state?.solicitud && location.state?.paciente) {
      setSolicitud(location.state.solicitud);
      setPaciente(location.state.paciente);

      if (location.state.solicitud.ticketId) {
        fetchTicket(location.state.solicitud.id);
      }
    } else if (id) {
      const solicitudEncontrada = data.find((item) => item.id === parseInt(id));
      if (solicitudEncontrada) {
        setSolicitud(solicitudEncontrada);
        if (solicitudEncontrada.ticketId) {
          fetchTicket(solicitudEncontrada.id);
        }
      }
    }
  }, [id, location.state, data, token]);

  if (!solicitud) {
    return <div>Solicitud no encontrada.</div>;
  }

  // PDF's
  const handleAbrirExamen = () => {
    if (imagenSeleccionada) {
      window.open(imagenSeleccionada, "_blank");
    }
  };

  const handleAbrirArchivo = async (archivo) => {
    try {
      const response = await fileService.DownloadFile(solicitud?.rutPaciente, archivo.solicitudId);
  
      // Crea una URL para el archivo
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
  
      // Abre el PDF en una nueva pestaña
      window.open(url, '_blank');
      
    } catch (error) {
      console.log('Error al abrir el archivo', error);
    }
  };


  const handleDescargarExamen = () => {
    if (imagenSeleccionada) {
      fetch(imagenSeleccionada)  // Obtener el archivo desde la URL
        .then((response) => response.blob())  // Convertir la respuesta a blob
        .then((blob) => {
          // Determinar la extensión del archivo según el tipo MIME
          const fileType = blob.type.split("/")[1];  // Obtener extensión basada en el tipo de archivo
          const fileName = fileType === "pdf" ? "examen.pdf" : `imagen.${fileType}`;  // PDF o imagen
  
          const url = window.URL.createObjectURL(blob);  // Crear URL temporal
          const link = document.createElement('a');
          link.href = url;
          link.download = fileName;  // Asignar el nombre de archivo
          document.body.appendChild(link);
          link.click();  // Forzar la descarga
          link.remove();  // Remover el enlace después de la descarga
        })
        .catch((error) => console.error('Error al descargar el archivo:', error));
    }
  };


  // Funciones para el tema de los PDF's que se suben a sigo.
  // NO TIENEN NADA QUE VER CON IMAGENEOLOGIA O LABORATORIO
  const handleSumitExamen = async (e) => {
    e.preventDefault();
    
    // Verificar que se haya seleccionado un archivo
    if (imagenSeleccionada == null) {
      console.log('Por favor selecciona un archivo');
      return;
    }

    try {
      // Realizar la petición POST a la API
      const response = await fileService.uploadFile(imagenSeleccionada, solicitud?.rutPaciente, id);
      showNotification(NOTIFICATION_MESSAGES.ARCHIVO_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
      console.log(`Archivo subido exitosamente: ${response.data}`);
      navigate(`/solicitud/${solicitud.rutPaciente}/${id}`, {
        state: { solicitud: solicitud, paciente: paciente },
        replace: true,
      });
      
    } catch (error) {
      showNotification(NOTIFICATION_MESSAGES.ARCHIVO_ERROR, NOTIFICATION_TYPES.ERROR);
      console.log('Error al subir el archivo', error);
    }
  };



  // esta fucnion es para borrar el archivo de la solicitud
  const handleDeleteFile = async (fileId) => {
    try {
      await fileService.deleteFile(fileId);
      showNotification(NOTIFICATION_MESSAGES.ARCHIVO_DELETE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
      console.log("Archivo eliminado exitosamente.");
      navigate(`/solicitud/${solicitud.rutPaciente}/${id}`, {
        state: { solicitud: solicitud, paciente: paciente },
        replace: true,
      });
    } catch (error) {
      showNotification(NOTIFICATION_MESSAGES.ARCHIVO_DELETE_ERROR, NOTIFICATION_TYPES.ERROR);
      console.log("Error al eliminar el archivo:", error);
    }
  };

  /* Esta función es para que al hacer click en el nombre de un archivo este
  se descargue */
  const handleArchivo = async (archivo) => {
    //Descarga el archivo
    try {
      const response = await fileService.DownloadFile(solicitud?.rutPaciente ,archivo.solicitudId);

        // Crea una URL de descarga
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;

      // Nombre sugerido para el archivo
      link.setAttribute('download', archivo.filename);
      
      // Agrega el link al DOM y dispara la descarga
      document.body.appendChild(link);
      link.click();

      // Limpia el link del DOM
      document.body.removeChild(link);

    } catch (error) {
      console.log('Error al descargar el archivo', error);
    }
    console.log(archivo);
  };

  
  

  return (
    <div className="container mt-5">
      <h2 className="txt-title" style={{ color: '#3484D9' }}>
          Solicitud
          {
            solicitud.ges === 1
            ? <TbHexagonLetterGFilled className='ms-2' style={{ color: "#FF5E57" }} />
            : <></>
          }
      </h2>
      <div className="row">
        <div className="col-md-4">
          <Display
            formFields={[
              {
                type: "text",
                id: "rut",
                label: "Paciente",
                labelColor: "azul",
                value: solicitud?.rutPaciente,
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
                  {paciente?.etapa === 0
                    ? <div><TbHexagonLetterT className='me-2'/>Tamizaje</div>
                    : paciente?.etapa === 1
                      ? <div><TbHexagonLetterDFilled className='me-2'/>Diagnóstico</div>
                      : paciente?.etapa === 2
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
                        {paciente?.diagnosticos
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
                id: "fechaSolicitud",
                label: "Detalles",
                labelColor: "azul",
                value: solicitud?.fechaSolicitud,
                tooltip: "Fecha de Emisión",
              },
              {
                type: "text",
                id: "estado",
                value: solicitud?.estado === 0
                  ? <div className="txt-rojo">Pendiente<FaTriangleExclamation className="ms-2"/></div>
                  : solicitud?.estado === 1
                    ? <div className="txt-naranjo">En proceso<FaHourglassHalf className="ms-2"/></div>
                    : solicitud?.estado === 2
                      ? <div className="txt-verde">Completada<FaCheckCircle className="ms-2"/></div>
                      : <div className="txt-negro">Rechazada<FaMinusCircle className="ms-2"/></div>,
                tooltip: "Estado",
              },
              {
                type: "text",
                id: "especialidad",
                value: solicitud?.especialidad,
                tooltip: "Especialidad",
              },
              {
                type: "text",
                id: "tipo",
                value: solicitud?.tipo,
                tooltip: "Tipo",
              },
              {
                type: "text",
                id: "fechaLimite",
                value: solicitud?.fechaLimite,
                tooltip: "Fecha Límite",
              },
              {
                type: "text",
                id: "ambulatorio",
                value: solicitud?.ambulatorio === 1
                  ? "Ambulatoria"
                  : "Hospitalaria",
                tooltip: "Origen",
              },
              {
                type: "textarea",
                id: "observaciones",
                value: solicitud?.observaciones,
                tooltip: "Observaciones"
              },
            ]}
          />
        </div>

        <div className="col-md-4">
          <Display
            formFields={[
              {
                type: "text",
                id: "fechaActualizacion",
                label: "Novedades",
                labelColor: "azul",
                value: solicitud?.fechaActualizacion,
                tooltip: "Fecha de Actualización",
                side: "left",
              },
              {
                type: "text",
                id: "etapa",
                value: solicitud?.etapa,
                tooltip: "Etapa",
                side: "left",
              },
              {
                type: "textarea",
                id: "comentarios",
                value: solicitud?.comentarios,
                tooltip: "Comentarios",
                side: "left",
              },
            ]}
          />

          {/* Ver PDF */}
          {/* Se mostrará la opción de subir un archivo solo si el usuario tiene 0 archivos subidos */}
          <div
            style={{
              padding: "10px 12px",   // Similar al padding de input
              borderRadius: "4px",     // Borde redondeado estándar de inputs
              backgroundColor: "#fff", // Fondo blanco como en inputs
              border: "1px solid #ced4da", // Color de borde de input estándar
              boxShadow: listaImagenes.length > 0 ? "0 0 0 0.2rem rgba(0,123,255,.25)" : "none", // Sombra en el focus
              maxWidth: "500px",
              margin: "auto",
              cursor: listaImagenes.length > 0 ? "pointer" : "default",
              fontFamily: "inherit", // Asegura la misma fuente que los inputs
              fontSize: "inherit",   // Asegura el mismo tamaño de fuente
              textAlign: "center",
            }}
            onClick={() => {
              if (listaImagenes.length > 0) {
                handleArchivo(listaImagenes[0]);  // Llama al handler para descargar el archivo
              }
            }}
          >
            {listaImagenes.length > 0 ? (
              <div>
                {/* Ícono de PDF */}
                <FaFileArrowDown size={20} />
                {/* Nombre del archivo */}
                <p style={{ margin: 0, fontWeight: "bold" }}>
                  {listaImagenes[0].filename}
                </p>
              </div>
            ) : (
              <p style={{ color: "#777", fontStyle: 'italic' }}>No hay un archivo subido</p>
            )}
          </div>
        </div>
      </div>

      {/* Botones izquierdos */}
      <div className="contenedor-flotantes-izq">
      {(role === "GESTOR"||(role === "MEDICO" && (rutTratante === solicitud?.rutTratante || 
      ticket?.rutTratante === rutTratante))) && (
        <>
        <Button className="btn-central btn-azul" onClick={toggleButtonsIzq} disabled={role === "LECTOR"}>
          <FaGear size={32}/>
        </Button>
        <OverlayTrigger
          placement="right"
          trigger={["hover", "focus"]}
          overlay={<Tooltip id="tooltip-create">Editar solicitud</Tooltip>}
        >
          <Button className={`btn-orbital ${isOpenIzq ? 'open' : ''} btn-1 btn-azul`} onClick={handleOpenEditar}>
            <FaPenToSquare size={24} />
          </Button>
        </OverlayTrigger>
        
        <OverlayTrigger
          placement="right"
          trigger={["hover", "focus"]}
          overlay={<Tooltip id="tooltip-create">Eliminar solicitud</Tooltip>}
        >
          <Button className={`btn-orbital ${isOpenIzq ? 'open' : ''} btn-2 btn-rojo`} onClick={handleOpenEliminar}>
            <FaTrash size={24} />
          </Button>
        </OverlayTrigger>
        </>
      )}

        {/* Botones derechos */}
        <div className="contenedor-flotantes-der">
          <Button className="btn-central btn-rojo" onClick={toggleButtonsDer} disabled={role === "LECTOR"}>
            <FaTools size={32}/>
          </Button>
          <OverlayTrigger
            placement="left"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Ir a perfil del paciente</Tooltip>}
          >
            <Button className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-3 btn-verde`} onClick={showPerfil}><FaPerson size={24} /></Button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="left"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Gestionar PDF</Tooltip>}
          >
            <Button className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-1 btn-rojo`} onClick={handleOpenSubirarchivo}>
              <FaFilePdf size={24} />
            </Button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="left"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Ir al comité de la solicitud</Tooltip>}
          >
            <Button className={`btn-orbital ${isOpenDer ? 'open' : ''} btn-2 btn-naranjo`} onClick={showComite} disabled={solicitud?.ambulatorio}><FaFile size={24} /></Button>
          </OverlayTrigger>

        </div>
      </div>

      <EditarSolicitud
        showModal={modals.editar}
        handleCloseModal={handleCloseEditar}
        formDataOg={solicitud}
        paciente={paciente}
      />

      <EliminarSolicitud
        showModal={modals.eliminar}
        handleCloseModal={handleCloseEliminar}
        solicitudId={solicitud.id}
      />


      <SubirArchivo
        showModal={modals.subirarchivo}
        handleCloseModal={handleCloseSubirarchivo}
        solicitudId={solicitud.id}
        listaImagenes={listaImagenes} 
        handleSumitExamen={handleSumitExamen} 
        handleDeleteFile={handleDeleteFile}
        imagenSeleccionada={imagenSeleccionada}
        setImagenSeleccionada={setImagenSeleccionada} 
      
      />
    </div>
  );
};

export default PerfilSolicitud;
