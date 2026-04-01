import React, { memo, useMemo, useState } from 'react';
import { FaCheckCircle, FaRegCircle } from 'react-icons/fa';
import { FaCalendar, FaDove, FaFile, FaHeart, FaMagnifyingGlass } from "react-icons/fa6";
import { TbHexagonLetterDFilled, TbHexagonLetterGFilled, TbHexagonLetterS, TbHexagonLetterT, TbHexagonLetterTFilled } from "react-icons/tb";
import { VerticalTimeline, VerticalTimelineElement } from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import '../styles/timeline.css';

const convertDateStringToDate = (dateString) => {
  const [day, month, year] = dateString.split('/');
  return new Date(year, month - 1, day); // month - 1 porque los meses en JavaScript son 0-indexados
};

const PhaseElement = memo(({ phase, isActive }) => (
  <VerticalTimelineElement
    className={`timeline-element ${phase.colorClass} ${isActive ? 'active' : 'inactive'}`}
    contentStyle={{ color: '#333', padding: '8px' }}
    contentArrowStyle={{ borderRight: `7px solid var(--${phase.colorClass}-color)` }}
    iconStyle={{
      fontSize: '1.2rem',
      background: `var(--${phase.colorClass}-color)`,
      color: '#fff',
      opacity: isActive ? 1 : 0.4
    }}
    icon={phase.icon}
  >
    <h4 className="vertical-timeline-element-title">{phase.name}</h4>
    <p>{phase.description}</p>
  </VerticalTimelineElement>
));

const TimelineEvent = memo(({ event }) => (
  <VerticalTimelineElement
    className={`timeline-element ${event.colorClass}`}
    contentArrowStyle={{ borderRight: `8px solid var(--${event.colorClass}-color)` }}
    iconStyle={{
      background: `var(--${event.colorClass}-color)`,
      color: '#fff',
    }}
    icon={event.icon}
  >
    {/* <h5><strong>{event.name}</strong></h5> */}
    <span>{event.description}</span><br/>
    <em className="event-date">{event.eventDate}</em>
  </VerticalTimelineElement>
));

const Timeline = ({ initialPhase, paciente, ticketsDetails, solicitudesDetails, diagnosticos }) => {
  const [currentPhase, setCurrentPhase] = useState(initialPhase);

  const phases = [
    { id: 0, name: "Tamizaje", icon: <TbHexagonLetterT />, colorClass: "tamizaje" },
    { id: 1, name: "Diagnóstico", icon: <TbHexagonLetterDFilled />, colorClass: "diagnostico" },
    { id: 2, name: "Tratamiento", icon: <TbHexagonLetterTFilled />, colorClass: "tratamiento" },
    { id: 3, name: "Seguimiento", icon: <TbHexagonLetterS />, colorClass: "seguimiento" }
  ];

  const combinedEvents = useMemo(() => {
    const allEvents = [
      ...ticketsDetails.map(ticket => ({
        name: "Comité",
        description:
          <>
            {
              ticket.estado === 1
                ? <>Se presentó el comité de <strong>{ticket.unidad}</strong> a cargo de <strong>{ticket.nombreTratante}</strong> el</>
                : <>El comité de <strong>{ticket.unidad}</strong> está agendado para presentarse el</>
            }
          </>,
        eventDate: ticket.fechaPresentacion,
        colorClass: "ticket",
        icon: <FaFile />
      })),
      ...solicitudesDetails.map(solicitud => ({
        name: "Solicitud",
        description:
          <>
            Se emitió una solicitud{solicitud.ges ? <TbHexagonLetterGFilled className='ms-2 me-2'></TbHexagonLetterGFilled> : " "}de <strong>{solicitud.tipo}</strong> que se encuentra <strong>{solicitudIcono(solicitud.estado)}</strong> el
          </>,
        eventDate: solicitud.fechaSolicitud,
        colorClass: "solicitud",
        icon: <FaHeart />
      })),
      ...diagnosticos.map(diagnostico => ({
        name: "Diagnóstico",
        description:
          <>
            Al paciente se le diagnosticó con <strong>{diagnostico.cie10}</strong> el
          </>,
        eventDate: diagnostico.fecha,
        colorClass: "diagnosticos",
        icon: <FaMagnifyingGlass />
      }))
    ];

    if (paciente.fechaIngreso) {
      allEvents.push({
        name: "Ingreso",
        description: <>El paciente <strong>ingresó</strong> el</>,
        eventDate: paciente.fechaIngreso,
        colorClass: "ingreso",
        icon: <FaCalendar />
      });
    }
    if (paciente.fechaDefuncion) {
      allEvents.push({
        name: "Defunción",
        description: <>El paciente <strong>falleció</strong> el</>,
        eventDate: paciente.fechaDefuncion,
        colorClass: "defuncion",
        icon: <FaDove />
      });
    }

    return allEvents.sort((a, b) => convertDateStringToDate(a.eventDate) - convertDateStringToDate(b.eventDate));
  }, [ticketsDetails, solicitudesDetails, diagnosticos]);

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "10px" }}>
      <VerticalTimeline layout="1-column" lineColor="#ddd" className="compact-timeline">
        {combinedEvents.map((event, index) => (
          <TimelineEvent key={`event-${index}`} event={event} />
        ))}
      </VerticalTimeline>
    </div>
  );
};

export default Timeline;

export const solicitudIcono = (estado) => {
  switch (estado) {
    case 0:
      return "pendiente";
    case 1:
      return "en proceso";
    case 2:
      return "completada";
    case 3:
      return "rechazada";
    default:
      return null; // Maneja cualquier caso inesperado
  }
};

export const ticketIcono = (estado) => {
  switch (estado) {
    case 0:
      return <><FaRegCircle className='ms-2 me-2' />Incompleto</>;
    case 1:
      return <><FaCheckCircle className='ms-2 me-2' />Completo</>;
    default:
      return null; // Maneja cualquier caso inesperado
  }
};