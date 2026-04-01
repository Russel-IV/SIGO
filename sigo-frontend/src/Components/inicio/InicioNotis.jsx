import moment from 'moment';
import { useCallback, useEffect, useRef } from 'react';
import CalendarService from '../../services/CalendarService';
import showNotification, { NOTIFICATION_TYPES } from '../../services/NotificationService';
import SolicitudService from '../../services/SolicitudService';
import TicketService from '../../services/TicketService';

const InicioNotis = ({ token, rutTratante, onNotificaciones, onNotiSolicitudes, onNotiComites }) => {
    const isFirstRender = useRef(true);

    // Función para cargar las notificaciones de eventos próximos
    const fetchNotificaciones = useCallback(async () => {
        try {
            const calendarService = new CalendarService(token);
            const response = await calendarService.getUpcomingEvents(rutTratante);
            const sortedNotifications = response.data.sort((a, b) => {
                const dateA = moment(a.fecha, "DD/MM/YYYY").toDate();
                const dateB = moment(b.fecha, "DD/MM/YYYY").toDate();
                return dateA - dateB;
            });
            onNotificaciones(sortedNotifications);

            // Mostrar notificación solo si no se ha mostrado antes en la sesión
            if (!sessionStorage.getItem("notificaciones_mostradas")) {
                sortedNotifications.forEach((notification) => {
                    showNotification(`${notification.evento} el ${notification.fecha}`, NOTIFICATION_TYPES.NOTI_R);
                });
                sessionStorage.setItem("notificaciones_mostradas", "true");
            }
        } catch (error) {
            console.error('Error al obtener notificaciones:', error);
        }
    }, [token, rutTratante, onNotificaciones]);

    // Función para cargar las notificaciones de solicitudes próximas
    const fetchNotiSolicitudes = useCallback(async () => {
        try {
            const solicitudService = new SolicitudService(token);
            const response = await solicitudService.getUpcomingSolicitudes(rutTratante);
            const sortedSolicitudes = response.data.sort((a, b) => {
                const dateA = moment(a.fecha, "DD/MM/YYYY").toDate();
                const dateB = moment(b.fecha, "DD/MM/YYYY").toDate();
                return dateA - dateB;
            });
            onNotiSolicitudes(sortedSolicitudes);

            // Mostrar notificación solo si no se ha mostrado antes en la sesión
            if (!sessionStorage.getItem("solicitudes_mostradas")) {
                sortedSolicitudes.forEach((solicitud) => {
                    showNotification(`Solicitud de ${solicitud.tipo} vence el ${solicitud.fechaLimite}`, NOTIFICATION_TYPES.NOTI_S);
                });
                sessionStorage.setItem("solicitudes_mostradas", "true");
            }
        } catch (error) {
            console.error('Error al obtener Solicitudes:', error);
        }
    }, [token, rutTratante, onNotiSolicitudes]);

    // Función para cargar las notificaciones de comités próximos
    const fetchNotiComites = useCallback(async () => {
        try {
            const ticketService = new TicketService(token);
            const response = await ticketService.getUpcomingTickets(rutTratante);
            const sortedTickets = response.data.sort((a, b) => {
                const dateA = moment(a.fecha, "DD/MM/YYYY").toDate();
                const dateB = moment(b.fecha, "DD/MM/YYYY").toDate();
                return dateA - dateB;
            });
            onNotiComites(sortedTickets);

            // Mostrar notificación solo si no se ha mostrado antes en la sesión
            if (!sessionStorage.getItem("comites_mostrados")) {
                sortedTickets.forEach((ticket) => {
                    showNotification(`Comité de ${ticket.unidad} agendado para el ${ticket.fechaPresentacion}`, NOTIFICATION_TYPES.NOTI_C);
                });
                sessionStorage.setItem("comites_mostrados", "true");
            }
        } catch (error) {
            console.error('Error al obtener comités:', error);
        }
    }, [token, rutTratante, onNotiComites]);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            fetchNotificaciones();
            fetchNotiSolicitudes();
            fetchNotiComites();
        }
    }, [fetchNotificaciones, fetchNotiSolicitudes, fetchNotiComites]);

    return null;
};

export default InicioNotis;
