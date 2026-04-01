// InicioPage.jsx
import { Container, Grid } from '@mui/material';
import { React, useCallback, useEffect, useState } from 'react';
import { FaCheckCircle, FaMinusCircle, FaRegCircle, FaUserCog } from 'react-icons/fa';
import { FaBell, FaCalendar, FaChartSimple, FaFile, FaHeart, FaHourglassHalf, FaPerson, FaRoute, FaTriangleExclamation } from "react-icons/fa6";
import { TbHexagonLetterDFilled, TbHexagonLetterGFilled, TbHexagonLetterS, TbHexagonLetterT, TbHexagonLetterTFilled } from "react-icons/tb";
import { useAuth } from '../../auth/AuthContext';
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import PacienteService from '../../services/PacienteService';
import SolicitudService from '../../services/SolicitudService';
import TicketService from '../../services/TicketService';
import '../../styles/InicioPage.css';
import '../../styles/cards.css';
import '../../styles/texto.css';
import DashboardCard from '../DashboardCard';
import InicioNotis from './InicioNotis';

const InicioPage = () => {
  const { token, userName, role, pacientesAsignados, rutTratante } = useAuth();

  // Estados para almacenar las notificaciones y solicitudes recibidas de InicioNotis
  const [notificaciones, setNotificaciones] = useState([]);
  const [notiSolicitudes, setNotiSolicitudes] = useState([]);
  const [notiComites, setNotiComites] = useState([]);

  // Funciones de callback para recibir los datos de InicioNotis
  const handleNotificaciones = (notificaciones) => {
    setNotificaciones(notificaciones);
  };
  const handleNotiSolicitudes = (notiSolicitudes) => {
    setNotiSolicitudes(notiSolicitudes);
  };
  const handleNotiComites = (notiComites) => {
    setNotiComites(notiComites);
};

  // Para obtener la cantidad de comites
  const [ComitesPacientes, setComitesPacientes] = useState(0);
  const [ComitesPacientesCompletos, setComitesPacientesCompletos] = useState(0);

  // Para obtener la cantidad de solicitudes
  const [solicitudes, setSolicitudes] = useState([]);
  const [solicitudesCompletas, setSolicitudesCompletas] = useState(0);
  const [solicitudesIncompletas, setSolicitudesIncompletas] = useState(0);
  const [error, setError] = useState(null);

  // Para obtener la cantidad de pacientes para el rol de gestor/lector
  const [pacientes, setPacientes] = useState([]);
  const [tamizaje, setTamizaje] = useState({});
  const [diagnostico, setDiagnostico] = useState({});
  const [tratamiento, setTratamiento] = useState({});
  const [seguimiento, setSeguimiento] = useState({});

  const [pacientesGES, setPacientesGES] = useState({});
  const [pacientesGeneral, setPacientesGeneral] = useState({})

  // Obtener el numero de pacientes (gestor/lector):
  const fetchPacientes = useCallback(async () => {
    try {
      const pacienteService = new PacienteService(token);
      let response;

      if (role === 'GESTOR' || role === 'LECTOR') {
        response = await pacienteService.getAllPacientes();
      } else if (role === 'MEDICO') {
        const ruts = pacientesAsignados;
        response = await pacienteService.getPacientesPorRol(role, ruts);
      } else {
        console.log('Rol de usuario no reconocido.');
        return;
      }

      // const pacientesData = response.data;
      const cantidadpacientes = response.data.filter(pacientes => pacientes.estado === 0).length;
      const pacientesvivos = response.data.filter(pacientes => pacientes.estado === 0);

      const pacientesvivosGES = pacientesvivos.filter(paciente => paciente.ges != "");

      const cantidadPacientesvivosGES = pacientesvivosGES.length;
      console.log(pacientesvivosGES)

      console.log(cantidadPacientesvivosGES)

      const pacientestamizaje = response.data.filter(pacientes => pacientes.etapa === 0 && pacientes.estado === 0);
      const pacientesdiagnosticos = response.data.filter(pacientes => pacientes.etapa === 1 && pacientes.estado === 0);
      const pacientestratamiento = response.data.filter(pacientes => pacientes.etapa === 2 && pacientes.estado === 0);
      const pacientesseguimiento = response.data.filter(pacientes => pacientes.etapa === 3 && pacientes.estado === 0);
      const pacientesgeneral = response.data.filter(pacientes => pacientes.ges === 0 && pacientes.estado === 0);

      setPacientes(cantidadpacientes);
      setPacientesGES(pacientesvivosGES);
      setTamizaje(pacientestamizaje);
      setDiagnostico(pacientesdiagnosticos);
      setTratamiento(pacientestratamiento);
      setSeguimiento(pacientesseguimiento);
      setPacientesGeneral(pacientesgeneral)

    } catch (error) {
      console.error('Error fetching de pacientes:', error);
      setError('No se pueden obtener los pacientes en este momento. Inténtalo de nuevo más tarde.');
    }
  }, [token, role, pacientesAsignados]);

  useEffect(() => {
    try {
      fetchPacientes();
    } catch(error){
      showNotification(NOTIFICATION_MESSAGES.INICIO_SOLICITUD_ERROR, NOTIFICATION_TYPES.ERROR);
    }
  }, [fetchPacientes]);

  // Obtener numero de comités
  const fetchComites = useCallback(async () => {
    try {
      const ticketService = new TicketService(token);
      let response;
      if (role === 'GESTOR' || role === 'LECTOR') {
        // Obtener todos los tickets para gestor o lector
        response = await ticketService.getAllTickets();
      } else if (role === "MEDICO") {
        // Obtener solo los tickets del médico actual
        response = await ticketService.getTicketsByTratante(rutTratante);
      } else {
        console.log('Rol de usuario no reconocido.');
        return;
      }

      const pendientes = response.data.filter(ticket => ticket.estado === 0);
      const completos = response.data.filter(ticket => ticket.estado === 1);
      setComitesPacientes(pendientes.length);
      setComitesPacientesCompletos(completos.length);

    } catch (error) {
      console.error(error);
    }
  }, [token, role, rutTratante]);

  useEffect(() => {
    try {
      fetchComites();
    } catch(error){
      showNotification(NOTIFICATION_MESSAGES.INICIO_SOLICITUD_ERROR, NOTIFICATION_TYPES.ERROR);
    }
  }, [fetchComites]);

  // Obtener el número de solicitudes
  const fetchSolicitudes = useCallback(async () => {
    try {
      const solicitudService = new SolicitudService(token);
      let response;

      if (role === "GESTOR" || role === "LECTOR") {
        response = await solicitudService.getAllSolicitudes();
      } else if (role === "MEDICO") {
        response = await solicitudService.getSolicitudesPacientesAsignados(rutTratante, pacientesAsignados);
      } else {
        console.log("Rol de usuario no reconocido.");
        return;
      }

      const solicitudesData = response.data;
      const completas = solicitudesData.filter(solicitud => solicitud.estado === 2).length;
      const incompletas = solicitudesData.filter(solicitud => solicitud.estado === 0).length;
      const EnProceso = solicitudesData.filter(solicitud => solicitud.estado === 1).length;

      setSolicitudes(EnProceso)
      setSolicitudesCompletas(completas);
      setSolicitudesIncompletas(incompletas);
    } catch (error) {
      console.error(error);
      setError("No se pueden obtener las solicitudes en este momento. Inténtalo de nuevo más tarde.");
    }
  }, [token, role, rutTratante, pacientesAsignados]);

  useEffect(() => {
    try {
      fetchSolicitudes();
    } catch(error){
      showNotification(NOTIFICATION_MESSAGES.INICIO_SOLICITUD_ERROR, NOTIFICATION_TYPES.ERROR);
    }
  }, [fetchSolicitudes]);

  if (!userName) {
    return <div>Loading user data...</div>;
  }

  return (
    <Container className="container mt-5 mb-5">
      {(role === "GESTOR") && (
        <>
          <h2 className="txt-title">
            <em>Bienvenido/a, gestor/a <span style={{ color: "#3484D9" }}>{userName}</span></em>
          </h2>
          <div className='mt-3 mb-4'>
            Aquí tiene un resumen para la <em>Gestión Oncológica</em> de todos los pacientes.
          </div>
        </>
      )}
      {role === 'MEDICO' && (
        <>
          <div>
            <h2 className="txt-title">
              <em>Bienvenido/a, dr. <span style={{ color: "#3484D9" }}>{userName}</span></em>
            </h2>
            <div className='mt-3 mb-4'>
              Aquí tiene un resumen para la <em>Gestión Oncológica</em> de sus pacientes.
            </div>
          </div>
        </>
      )}
      {(role === "LECTOR") && (
        <>
          <h2 className="txt-title">
            <em>Bienvenido/a, lector/a <span style={{ color: "#3484D9" }}>{userName}</span></em>
          </h2>
          <div className='mt-3 mb-4'>
            Aquí tiene un resumen para la <em>Gestión Oncológica</em> de todos los pacientes.
          </div>
        </>
      )}

      {role === 'MEDICO' && (
        <InicioNotis
          token={token}
          rutTratante={rutTratante}
          onNotificaciones={handleNotificaciones}
          onNotiSolicitudes={handleNotiSolicitudes}
          onNotiComites={handleNotiComites}
        />
      )}

      <Grid container spacing={4}>
        {role === "MEDICO" && (
          <DashboardCard
            title="Pacientes"
            content={
              <div className="card-content">
                <div className="card-text">
                  <TbHexagonLetterGFilled className="me-2" />GES: {pacientesGES.length}<br />
                  <div className='fw-bold'>Total: {pacientes}</div><br />
                  <em>*Pacientes activos/no fallecidos</em>
                </div>
                <FaPerson className="card-icon" size={150} />
              </div>
            }
            redirectPath="/fichas"
          >
          </DashboardCard>
        )}
        {(role === "GESTOR" || role === "LECTOR") && (
          <DashboardCard
            title="Pacientes"
            content={
              <div className="card-content">
                <div className="card-text">
                  <TbHexagonLetterGFilled className="me-2" />GES: {pacientesGES.length}<br />
                  <div className='fw-bold'>Total: {pacientes}</div><br/>
                  <em>*Pacientes activos/no fallecidos</em>
                </div>
                <FaPerson className="card-icon" size={150} />
              </div>
            }
            redirectPath="/fichas"
          />
        )}

        {role === "MEDICO" && (
          <DashboardCard
            title="Comités"
            content={
              <div className="card-content">
                <div className="card-text">
                  <FaRegCircle className="me-2" />Incompletos: {ComitesPacientes}<br />
                  <FaCheckCircle className="me-2" />Completos: {ComitesPacientesCompletos}
                </div>
                <FaFile className="card-icon" size={150} />
              </div>
            }
            redirectPath="/comites"
          >
          </DashboardCard>
        )}
        {(role === "GESTOR" || role === "LECTOR") && (
            <DashboardCard
            title="Comités"
            content={
              <div className="card-content">
                <div className="card-text">
                  <FaRegCircle className="me-2" />Incompletos: {ComitesPacientes}<br />
                  <FaCheckCircle className="me-2" />Completados: {ComitesPacientesCompletos}<br />
                  <div className='fw-bold'>Total: {ComitesPacientesCompletos + ComitesPacientes}</div>
                </div>
                <FaFile className="card-icon" size={150} />
              </div>
            }
            redirectPath="/comites"
          >
          </DashboardCard>
        )}

        {role === "MEDICO" && (
          <DashboardCard
            title="Solicitudes"
            content={
              <div className="card-content">
                <div className="card-text">
                  <FaMinusCircle className="me-2" />Rechazadas:<br />
                  <FaTriangleExclamation className="me-2" />Pendientes: {solicitudesIncompletas}<br />
                  <FaHourglassHalf className="me-2" />En proceso: {solicitudes}<br />
                  <FaCheckCircle className="me-2" />Completadas: {solicitudesCompletas}<br />
                  <div className='fw-bold'>Total: {solicitudes + solicitudesCompletas+ solicitudesIncompletas}</div>
                </div>
                <FaHeart className="card-icon" size={150} />
              </div>
            }
            redirectPath="/solicitudes"
          >
          </DashboardCard>
        )}
        {(role === "GESTOR" || role === "LECTOR") && (
          <DashboardCard
            title="Solicitudes"
            content={
              <div className="card-content">
                <div className="card-text">
                  <FaMinusCircle className="me-2" />Rechazadas:<br />
                  <FaTriangleExclamation className="me-2" />Pendientes: {solicitudesIncompletas}<br />
                  <FaHourglassHalf className="me-2" />En proceso: {solicitudes}<br />
                  <FaCheckCircle className="me-2" />Completadas: {solicitudesCompletas}<br />
                  <div className='fw-bold'>Total: {solicitudes + solicitudesCompletas+ solicitudesIncompletas}</div>
                </div>
                <FaHeart className="card-icon" size={150} />
              </div>
            }
            redirectPath="/solicitudes"
          >
          </DashboardCard>
        )}

        {(role === "GESTOR" || role === "LECTOR" || role === "MEDICO") &&(
          <DashboardCard
            title="Ruta Oncológica"
            content={
              <div className="card-content">
                <div className="card-text">
                  <TbHexagonLetterT className="me-2" />Tamizaje: {tamizaje.length} <br/>
                  <TbHexagonLetterDFilled className="me-2" />Diagnóstico: {diagnostico.length} <br/>
                  <TbHexagonLetterTFilled className="me-2" />Tratamiento: {tratamiento.length} <br/>
                  <TbHexagonLetterS className="me-2" />Seguimiento: {seguimiento.length} <br/>
                  <div className='fw-bold'>Total: {tamizaje.length + diagnostico.length + tratamiento.length + seguimiento.length}</div>
                </div>
                <FaRoute className="card-icon" size={150} />
              </div>
            }
          >
          </DashboardCard>
        )}
        
        {role === "MEDICO"&& (
          <DashboardCard
            title="Calendario"
            content={
              <div className="card-content">
                <div className="card-text">
                  En los próximos 3 días: {}<br />
                  <FaCalendar className='me-2' />{notificaciones.length} recordatorio(s)<br />
                  <FaHeart className='me-2' />{notiSolicitudes.length} solicitud(es)<br />
                  <FaFile className='me-2' />{notiComites.length} comité(s)<br />
                </div>
                <FaCalendar className="card-icon" size={150} />
              </div>
            }
            redirectPath="/calendar"
          >
          </DashboardCard>
        )}
        {(role === "GESTOR" || role === "LECTOR") && (
          <DashboardCard
            title="Estadísticas"
            content={
              <div className="card-content">
                <div className="card-text">
                  <div style={{ width: "170px" }}>
                    Visualize las estadísticas recopiladas por SIGO en forma de gráficas para la toma de decisiones.
                  </div>
                </div>
                <FaChartSimple className="card-icon" size={150} />
              </div>
            }
            redirectPath="/graficas"
          >
          </DashboardCard>
        )}

        {(role === "MEDICO") && (
          <DashboardCard
            title="Evento"
            content={
              <div className="card-content">
                <div className="card-text">
                    Su próximo evento es:<br />
                </div>
                <FaBell className="card-icon" size={150} />
              </div>
            }
            >
          </DashboardCard>
        )}
        {(role === "GESTOR") && (
          <DashboardCard
            title="Cuentas"
            content={
              <div className="card-content">
                <div className="card-text">
                  Gestores: {} <br/>
                  Médicos: {} <br/>
                  Lectores: {}
                  <div className='fw-bold'>Total: {}</div>
                </div>
                <FaUserCog className="card-icon" size={150} />
              </div>
            }
            redirectPath="/administracion"
          >
          </DashboardCard>
        )}
        
      </Grid>
    </Container>
  );
};

export default InicioPage;