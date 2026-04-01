import { format, toZonedTime } from 'date-fns-tz';
import React, { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { FaSave } from "react-icons/fa";
import { FaPenToSquare } from "react-icons/fa6";
import BitacoraService from '../../services/BitacoraService';
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import GenerarModal from '../GenerarModal';

// Función para parsear la cadena de fecha
function parseDateString(dateString) {
    // Reemplazar "p. m." por "PM" para facilitar el parseo
    dateString = dateString.replace('p. m.', 'PM').replace('a. m.', 'AM');

    const [datePart, timePart] = dateString.split(' ');
    const [day, month, year] = datePart.split('/');
    let [hours, minutes] = timePart.split(':');

    // Obtener el AM/PM
    const amPm = timePart.slice(-2).toLowerCase();

    // Convertir la hora a formato 24 horas
    if (amPm === 'pm' && hours !== '12') {
        hours = (parseInt(hours) + 12).toString();
    } else if (amPm === 'am' && hours === '12') {
        hours = '00';
    }

    return new Date(`${year}-${month}-${day}T${hours}:${minutes}`);
}

// Función para obtener la fecha y hora formateada
function getFormattedDateTime(dateString, timeZone = 'America/Santiago') {
    const date = parseDateString(dateString) || new Date();
    const zonedDate = toZonedTime(date, timeZone);
    return format(zonedDate, "yyyy-MM-dd'T'HH:mm", { timeZone });
}


const BitacoraModalEdit = ({
    showModalBitacoraEdit,
    handleCloseModalBitacoraEdit,
    rut,
    token,
    fetchBitacoras,
    bitacora
}) => {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        rutPaciente: '',
        fecha: '',
        observacion: ''
    });

    useEffect(() => {
        if (bitacora) {
            setFormData({
                rutPaciente: rut,
                fecha: getFormattedDateTime(bitacora.fecha),
                observacion: bitacora.observacion || ''
            });
        }
    }, [bitacora]);

    const handleUpdateBitacora = async (e) => {
        e.preventDefault();
        setLoading(true);
        const bitacoraService = new BitacoraService(token);

        const updatedBitacora = {
            rutPaciente: rut,
            fecha: formData.fecha,
            observacion: formData.observacion,
        };

        try {
            await bitacoraService.updateBitacora(bitacora.id, updatedBitacora);
            showNotification(NOTIFICATION_MESSAGES.BITACORA_EDIT_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
            handleCloseModalBitacoraEdit();
            fetchBitacoras();
        } catch (error) {
            if (error.response) {
                showNotification(NOTIFICATION_MESSAGES.BITACORA_EDIT_ERROR, NOTIFICATION_TYPES.ERROR);
            } if (error.request) {
                showNotification(NOTIFICATION_MESSAGES.REQUEST_ERROR, NOTIFICATION_TYPES.ERROR);
            }
        } finally {
            setLoading(false);
        }
    };

    const formFields = [
        {
            type: "text",
            id: "rutPaciente",
            label: "RUT",
            placeholder: "Ingrese el RUT sin puntos y con guión",
            required: true,
            pattern: "^d{8}-[dKk]$",
            value: formData.rutPaciente,
            onChange: null,
            readOnly: true,
        },
        {
            type: 'datetime-local',
            id: 'fecha',
            label: 'Fecha',
            placeholder: '',
            value: formData.fecha,
            onChange: (e) => setFormData({ ...formData, fecha: e.target.value }),
            required: true,
        },
        {
            type: 'textarea',
            id: 'observacion',
            label: 'Observación',
            placeholder: 'Ingrese bitácora',
            value: formData.observacion,
            onChange: (e) => setFormData({ ...formData, observacion: e.target.value }),
            required: true,
        }
    ];

    return (
        <GenerarModal
            showModal={showModalBitacoraEdit}
            handleCloseModal={handleCloseModalBitacoraEdit}
            title={<div className="modal-azul"><FaPenToSquare className="me-2"/>Editar Bitácora</div>}
            formFields={formFields}
            formData={formData}
            handleSubmit={handleUpdateBitacora}
            submitButton={<Button className="btn-textual btn-azul me-2" type="submit" disabled={loading}><FaSave className="me-2"/>Guardar</Button>}
        />
    );
};

export default BitacoraModalEdit;
