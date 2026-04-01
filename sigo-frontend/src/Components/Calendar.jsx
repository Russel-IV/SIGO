import moment from 'moment';
import 'moment/locale/es';
import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import Button from 'react-bootstrap/Button';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import { FaChevronLeft, FaChevronRight, FaSave, FaSpinner, FaThList, FaTrash } from "react-icons/fa";
import { FaCalendarDay, FaCalendarDays, FaCalendarPlus, FaCalendarWeek, FaFile, FaHeart, FaPenToSquare } from "react-icons/fa6";
import { useAuth } from "../auth/AuthContext";
import CalendarService from '../services/CalendarService'; // Asegúrate de importar CalendarService
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../services/NotificationService';
import SolicitudService from '../services/SolicitudService';
import TicketService from '../services/TicketService';
import '../styles/botones_colores.css';
import '../styles/botones_flotantes.css';
import '../styles/botones_textuales.css';
import '../styles/calendar.css';
import '../styles/notificaciones.css';
import GenerarModal from './GenerarModal';
moment.locale('es');

const localizer = momentLocalizer(moment);

const messages = {
  previous: <FaChevronLeft />,
  today: 'Hoy',
  next: <FaChevronRight />,
  month: <><FaCalendarDays className='me-2' />Mes</>,
  week: <><FaCalendarWeek className='me-2' />Semana</>,
  day: <><FaCalendarDay className='me-2' />Día</>,
  agenda: <><FaThList className='me-2' />Agenda</>,
  date: 'Fecha',
  time: 'Hora',
  event: 'Evento',
  noEventsInRange: 'No hay eventos en este rango.',
  showMore: total => `Ver más (${total})`,
};

const eventRender = ({ event }) => {
  const unidad = event.unidad || "";
  const tipo = event.tipo || "";
  const rutPaciente = event.rutPaciente || "RUT no especificado";

  return (
    <div>
      {event.isTicket && (
        <><FaFile className='me-2' /><strong className='me-2'>{unidad}</strong>{rutPaciente}</>
      )}
      {event.isSolicitud && (
        <><FaHeart className='me-2' /><strong className='me-2'>{tipo}</strong>{rutPaciente}</>
      )}
      {!event.isTicket && !event.isSolicitud && (
        <>{event.title}</>
      )}
    </div>
  );
};

const CalendarComp = () => {
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [hideButtons, setHideButtons] = useState(false);
  const [tipoEvento, setTipoEvento] = useState('recordatorio');
  const [newEvent, setNewEvent] = useState({
    evento: '',
    fecha: '',
    id: null,
    rutTratante: '',
  });

  useEffect(() => {
    const loadEventsAndTicketsAndSolicitudes = async () => {
      try {
        // Ejecutar ambas funciones al mismo tiempo
        const [eventResponse, ticketResponse, solicitudResponse] = await Promise.all([fetchEvents(), fetchTickets(), fetchSolicitudes()]);
        setEvents([...eventResponse, ...ticketResponse, ...solicitudResponse]);
      } catch (error) {
          showNotification(NOTIFICATION_MESSAGES.EYT_LOAD_ERROR, NOTIFICATION_TYPES.ERROR);
        console.error('Error al cargar eventos, tickets y solicitudes:', error);
      }
    };

    loadEventsAndTicketsAndSolicitudes();
  }, []); // Ejecuta solo al montar el componente

  const { token, role, rutTratante } = useAuth();
  const calendarService = new CalendarService(token);
  // Función para cargar los eventos desde la base de datos
  const fetchEvents = useCallback(async () => {
  try {
    const response = await calendarService.getCalendarsByRut(rutTratante);
    return response.data.map(event => {
      const formattedDate = moment(event.fecha, "DD/MM/YYYY").format("YYYY-MM-DDTHH:mm");
      return {
        title: event.evento,
        start: moment(formattedDate).toDate(),
        end: moment(formattedDate).toDate(),
        id: event.id,
      };
    });
  } catch (error) {
    console.error('Error al cargar los eventos:', error);
    return [];
  }
}, []);

const ticketService = new TicketService(token);
const fetchTickets = useCallback(async () => {
  try {
    const response = await ticketService.getTicketsByTratante(rutTratante);
    return response.data.map(ticket => {
      const formattedDate = moment(ticket.fechaPresentacion, "DD/MM/YYYY").format("YYYY-MM-DDTHH:mm");
      return {
        title: `Comité: ${ticket.unidad} del paciente ${ticket.rutPaciente}`,
        unidad: ticket.unidad,
        rutPaciente: ticket.rutPaciente,
        start: moment(formattedDate).toDate(),
        end: moment(formattedDate).toDate(),
        id: ticket.id,
        isTicket: true,
        isSolicitud: false,
      };
    });
  } catch (error) {
    console.error('Error al cargar los tickets:', error);
    return [];
  }
}, [rutTratante]);

const solicitudService = new SolicitudService(token);
const fetchSolicitudes = useCallback(async () => {
  try {
    const response = await solicitudService.getSolicitudesByTratante(rutTratante);
    console.log(response);
    return response.data.map(solicitud => {
      const formattedDate = moment(solicitud.fechaLimite, "DD/MM/YYYY").format("YYYY-MM-DD");
      return {
        title: `Solicitud: ${solicitud.tipo} del paciente ${solicitud.rutPaciente}`,
        tipo: solicitud.tipo,
        rutPaciente: solicitud.rutPaciente,
        start: moment(formattedDate).toDate(),
        end: moment(formattedDate).toDate(),
        id: solicitud.id,
        isTicket: false,
        isSolicitud: true,
      };
    });
  } catch (error) {
    console.error('Error al cargar los tickets:', error);
    return [];
  }
}, [rutTratante]);

// Función para aplicar estilos personalizados a los eventos
const eventStyleGetter = (event) => {
  if (event.isTicket) {
    return {
      style: {
        backgroundColor: '#FDA84D',
        color: 'white',
        border: 'transparent'
      },
    };
  } else if (event.isSolicitud) {
    return {
      style: {
        backgroundColor: '#FF5E57',
        color: 'white',
        border: 'transparent'
      },
    };
  }
  return {
    style: {
      backgroundColor: '#3484D9',
      color: 'white',
      border: 'transparent'
    },
  };
};

  const handleOpenModal = () => {
    const currentDate = new Date().toLocaleDateString('en-CA', {
      timeZone: 'America/Santiago',
    });
    setNewEvent({ evento: '', fecha: currentDate, id: null, rutTratante: rutTratante });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setTipoEvento('recordatorio');
    setShowModal(false);
  };

  const adjustDateForTimezone = date => {
    const newDate = new Date(date);
    return new Date(newDate.getTime() + newDate.getTimezoneOffset() * 60000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewEvent({ ...newEvent, [name]: value });
  };

  const handleSelectEvent = (event) => {
    setNewEvent({
      evento: event.title,
      fecha: moment(event.start).format("YYYY-MM-DD"), // Asegurar que la fecha esté en el formato correcto
      id: event.id, // Cargar el ID del evento seleccionado
      rutTratante: event.rutTratante,
    });
    setHideButtons(event.isTicket || event.isSolicitud);
    setTipoEvento(
      event.isTicket
        ? 'ticket'
        : event.isSolicitud
          ? 'solicitud'
          : 'recordatorio'
    );
    setShowModal(true); // Abrir el modal para editar
  };

  // Función para agregar el evento y guardarlo en la base de datos
  const handleAddEvent = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (newEvent.evento && newEvent.fecha) {
      const startDate = adjustDateForTimezone(new Date(newEvent.fecha));
      const endDate = new Date(startDate);
      // endDate.setHours(endDate.getHours() + 1);

      const eventToSave = {
        evento: newEvent.evento,
        fecha: startDate.toISOString().slice(0, 16),
        rutTratante: rutTratante,
      };

      try {
        // Guardar evento en la base de datos
        await calendarService.saveCalendar(eventToSave);
        // Llamar a fetchEvents para cargar los eventos nuevamente
        handleCloseModal();
        const [eventResponse, ticketResponse, solicitudResponse] = await Promise.all([fetchEvents(), fetchTickets(), fetchSolicitudes()]);
        setEvents([...eventResponse, ...ticketResponse, ...solicitudResponse]);
        showNotification(NOTIFICATION_MESSAGES.EVENTO_CREATE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
        
      } catch (error) {
        console.error('Error al guardar el evento:', error);
          showNotification(NOTIFICATION_MESSAGES.EVENTO_CREATE_ERROR, NOTIFICATION_TYPES.ERROR);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (newEvent.evento && newEvent.fecha && newEvent.id) {
      const updatedEvent = {
        evento: newEvent.evento,
        fecha: new Date(newEvent.fecha).toISOString().slice(0, 16),
      };

      try {
        // Actualizar evento en la base de datos
        await calendarService.updateCalendar(newEvent.id, updatedEvent);
        // Recargar los eventos
        handleCloseModal(); // Cerrar modal después de actualizar
        const [eventResponse, ticketResponse, solicitudResponse] = await Promise.all([fetchEvents(), fetchTickets(), fetchSolicitudes()]);
        setEvents([...eventResponse, ...ticketResponse, ...solicitudResponse]);
        showNotification(NOTIFICATION_MESSAGES.EVENTO_EDIT_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
        
      } catch (error) {
        console.error('Error al actualizar el evento:', error);
        showNotification(NOTIFICATION_MESSAGES.EVENTO_EDIT_ERROR, NOTIFICATION_TYPES.ERROR);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDeleteEvent = async () => {
    if (newEvent.id) {
      setDeleting(true);
      try {
        // Eliminar evento en la base de datos
        await calendarService.deleteCalendarById(newEvent.id);
        // Recargar los eventos
        handleCloseModal(); // Cerrar modal después de eliminar
        const [eventResponse, ticketResponse, solicitudResponse] = await Promise.all([fetchEvents(), fetchTickets(), fetchSolicitudes()]);
        setEvents([...eventResponse, ...ticketResponse, ...solicitudResponse]);
        showNotification(NOTIFICATION_MESSAGES.EVENTO_DELETE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
        
      } catch (error) {
        console.error('Error al eliminar el evento:', error);
        showNotification(NOTIFICATION_MESSAGES.EVENTO_DELETE_ERROR, NOTIFICATION_TYPES.ERROR);
      } finally {
        setDeleting(false);
      }
    }
  };

  const formFields = [
    {
      type: 'date',
      id: 'fecha',
      label: 'Fecha',
      required: true,
      onChange: handleInputChange,
      value: newEvent.fecha,
      readOnly: hideButtons
    },
    {
      type: 'text',
      id: 'evento',
      label: 'Descripción',
      placeholder: 'Ingrese una descripción',
      required: true,
      onChange: handleInputChange,
      value: newEvent.evento,
      readOnly: hideButtons
    },
  ];

  return (
    <div className='container mt-5'>

      {/* <h2 className='txt-title txt-morado'><FaCalendar className="me-2" />Calendario</h2> */}
      <div>
        <div style={{ height: '500px' }}>
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            messages={messages}
            // style={{ height: 500, margin: '20px' }}
            onSelectEvent={handleSelectEvent}
            eventPropGetter={eventStyleGetter}
            components={{
              event: eventRender, // Personaliza el renderizado de los eventos
            }}
          />
        </div>

        <GenerarModal
          showModal={showModal}
          handleCloseModal={handleCloseModal}
          title={
            tipoEvento === 'ticket' ? (
              <div className="modal-naranjo">
                <FaFile className="me-2" />Detalles Comité
              </div>
            ) : tipoEvento === 'solicitud' ? (
              <div className="modal-rojo">
                <FaHeart className="me-2" />Detalles Solicitud
              </div>
            ) : (
              newEvent.id ? (
                <div className="modal-azul">
                  <FaPenToSquare className="me-2" />Editar Recordatorio
                </div>
              ) : (
                <div className="modal-azul">
                  <FaCalendarPlus className="me-2" />Añadir Recordatorio
                </div>
              )
            )
          }
          formFields={formFields}
          formData={newEvent}
          handleSubmit={newEvent.id ? handleUpdateEvent : handleAddEvent}
          submitButton={(
            <>
              {!hideButtons && (
                <>
                  <Button className="btn-textual btn-azul me-2" type="submit" disabled={loading}>
                    {newEvent.id
                      ? loading
                        ? <div><FaSpinner className="me-2" />Guardar</div>
                        : <div><FaSave className="me-2" />Guardar</div>
                      : loading
                        ? <div><FaSpinner className="me-2" />Añadir</div>
                        : <div><FaCalendarPlus className="me-2" />Añadir</div>
                    }
                  </Button>
                  {newEvent.id && (
                    <Button className="btn-textual btn-rojo me-2" onClick={handleDeleteEvent} disabled={deleting}>
                      {deleting
                        ? <FaSpinner className="me-2" />
                        : <FaTrash className="me-2" />
                      }
                      Eliminar
                    </Button>
                  )}
                </>
              )}
            </>
          )}
        />
      </div>

      <div className="contenedor-flotantes-der">
        {role === "GESTOR" || role === "MEDICO" &&  (
          <OverlayTrigger
            placement="left"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Añadir recordatorio</Tooltip>}
          >
            <Button className="btn-central btn-azul" onClick={handleOpenModal}>
              <FaCalendarPlus size={32} />
            </Button>
          </OverlayTrigger>
        )}
      </div>

    </div>
  );
};

export default CalendarComp;
