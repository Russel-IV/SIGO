import { format, toZonedTime } from 'date-fns-tz';
import React, { useCallback, useEffect, useState } from 'react';
import Button from 'react-bootstrap/Button';
import BitacoraService from '../../services/BitacoraService';
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
//Librerias para el manejo de la IA
import OpenAI from 'openai';
import { zodResponseFormat } from "openai/helpers/zod";
import { FaCalendarPlus } from "react-icons/fa6";
import { z } from "zod";
import { useAuth } from "../../auth/AuthContext";
import GenerarModal from '../GenerarModal';

//Librerias para el manejo de los síntomas
import SintomaService from '../../services/SintomaService';

function getFormattedDateTime(dateString, timeZone = 'America/Santiago') {
    const date = new Date(dateString || new Date());
    const zonedDate = toZonedTime(date, timeZone);
    return format(zonedDate, "yyyy-MM-dd'T'HH:mm", { timeZone });
}

const BitacoraModal = ({ showModal, handleCloseModal, rutFijo, fetchBitacoras }) => {
    // --- Variables ---
    const [formData, setformData] = useState({
        rutPaciente: rutFijo || "",
        fecha: "",
        observacion: "",
    });


    // Auth y Services
    const { token } = useAuth();

    const [fechaHora, setFechaHora] = useState("");
    const [loading, setLoading] = useState(false);

    // ¿Para qué es este reset?
    const resetForm = useCallback(() => {
        setformData({
            rutPaciente: rutFijo || "",
            fecha: "",
            observacion: "",
        });
    }, [rutFijo]);

    useEffect(() => {
        if (rutFijo) {
            const currentDateTime = getFormattedDateTime();
            setformData((prevData) => ({
                ...prevData,
                rutPaciente: rutFijo,
                fecha: currentDateTime,
            }));
        }
    }, [rutFijo]);

    // Input
    const handleChange = (e) => {
        const { name, value } = e.target;
        setformData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    useEffect(() => {
        if (showModal) {
            const currentDateTime = getFormattedDateTime();  // Obtiene la fecha y hora actual en formato yyyy-MM-dd HH:mm
            setformData((prevData) => ({
                ...prevData,
                fecha: currentDateTime,  // Aquí se autocompleta la fecha y hora en un solo campo
            }));
        } else {
            resetForm();
        }
    }, [showModal, resetForm]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

         // Instanciamos el servicio de sintomas y bitacora
        const bitacoraService = new BitacoraService(token);
        const sintomaService = new SintomaService(token);

    
        const nuevaBitacora = {
            ...formData,
            fecha: `${formData.fecha || getFormattedDateTime().split(" ")[0]} ${fechaHora}`,  // Combina la fecha seleccionada con la hora actual
            panas: [], //Para que no se inicialice un valor 'null'
            sintomas: [], //Para que no se inicialice un valor 'null'
        };

        try {
            // Usamos el servicio 'sintomaService' para obtener los síntomas de la DB
            let sintomas = [];
            const response_sintomas = (await sintomaService.getAllSintomas()).data
            for (let i = 0; i < response_sintomas.length; i++) {
                sintomas.push(response_sintomas[i].sintoma);
              }
            console.log(sintomas);
            //Se hace una conexión con el cliente de openAI
            const openai = new OpenAI(
                {
                    apiKey: process.env.REACT_APP_OPENAI_API_KEY,
                    dangerouslyAllowBrowser: true
                }
            );

            //Se define la structura de la respuesta de los síntomas
            const ListaSintomas = z.object({
                sintomas: z.array(z.string()),
            });

            /* Se llama al servicio 'BitacoraService' y se hace uso de su método saveBitacora y, además, guardamos el id 
             de la bitacora que se acaba de guardar en la DB. */
            const id_bitacora = (await bitacoraService.saveBitacora(nuevaBitacora)).data.data.id;

            showNotification(NOTIFICATION_MESSAGES.BITACORA_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
            handleCloseModal();
            // Se re-renderizan la bitacoras, para incluir a la que fue agregada recién
            fetchBitacoras();

            /*Debido a que existe una latencia considerable en la obtención de los sintomas,
            todo ese procedimiento se hace despues de registrar la bitácora */
        
            
            //Se envia una solicitud en la que se le pide que detecte los sintomas
            const completion = await openai.beta.chat.completions.parse({
                model: "gpt-4o-mini",
                messages: [
                    // Acá simplemente concatenamos los síntomas
                    { role: "system", content: `"Eres un asistente que debe ayudarme a detectar síntomas que aparecen en un string que te voy a pasar como prompt. Los únicos síntomas que debes detectar son los de esta lista ${sintomas}. Si no hay ningún sintoma, retorna una lista vacía` },
                    {
                        role: "user",
                        //en el content va la observación que debe ser analizada
                        content: nuevaBitacora.observacion,
                    },
                ],
                
                response_format: zodResponseFormat(ListaSintomas, "lista_sintomas"),
            });

            //Se manipula la respuesta con los síntomas; se retorna algo así. {"sintomas": "[]"}
            // Es acá donde se debe hacer un PUT para agregar los síntoma detectados a la bitacora en la DB
            bitacoraService.updateBitacora(id_bitacora, completion.choices[0].message.content);

            console.log('chat', completion.choices[0].message.content);

            /* Para la HU 18, 'estado emocional del paciente', se hará uso de la escala 'PANAS'
            Importante aclarar que esta no es una herramienta de diagnóstico médico sino, a lo más, un indicador
            La escala será modificada un poco para que calze con la HU. Pero en resumen, esta escala
            otorga una medición en base a la frecuencia de ciertas palabras o emociones.
            */

            
            //Se define la structura de la respuesta de los síntomas
            const ListaTerminos = z.object({
                panas: z.array(z.string()),
            });

            // Volvemos a hacer un llamado con la IA para detectar estas 'emociones'
            const completion_pana = await openai.beta.chat.completions.parse({
                model: "gpt-4o-mini",
                messages: [
                    { role: "system", content: "Eres un asistente que debe ayudarme a detectar ciertas emociones en un string que te voy a pasar como prompt. Las únicas emociones que debes detectar son las siguientes [alerta, inspirado, determinado, atento, activo] y [asustado, nervioso, inquieto, irritable, avergonzado]. Si no detectas ningúna emoción o el texto parece no tener sentido retorna una lista vacía" },
                    {
                        role: "user",
                        //en el content va la observación que debe ser analizada
                        content: nuevaBitacora.observacion,
                    },
                ],
                
                response_format: zodResponseFormat(ListaTerminos, "lista_terminos"),
            });

            //manipulamos la respuesta
            bitacoraService.updateBitacora(id_bitacora, completion_pana.choices[0].message.content);
            //console.log("terminos PANA's encontrados",completion_pana.choices[0].message.content);

            // Este nuevo Fetch hace q se vuelva a renderizar la wea con los síntomas detectados si es que los hay
            fetchBitacoras();
            
        } catch (error) {
            if (error.response) {
                showNotification(NOTIFICATION_MESSAGES.BITACORA_ERROR, NOTIFICATION_TYPES.ERROR);
            } if (error.request) {
                showNotification(NOTIFICATION_MESSAGES.REQUEST_ERROR, NOTIFICATION_TYPES.ERROR);
            }
        } finally {
            setLoading(false);
        }
    };

    const formFields = [
        { type: "text", id: "rutPaciente", label: "RUT", placeholder: "Ingrese el RUT", required: true, value: formData.rutPaciente, readOnly: !!rutFijo ? true : false, onChange: !!rutFijo ? null : handleChange },
        { type: "datetime-local", id: "fecha", label: "Fecha", required: true, value: formData.fecha, onChange: handleChange },
        { type: "textarea", id: "observacion", label: "Observación", placeholder: "Ingrese el contenido", required: true, value: formData.observacion, onChange: handleChange },
    ];

    return (
        <GenerarModal
            showModal={showModal}
            handleCloseModal={handleCloseModal}
            title={
                <div className="modal-azul">
                    <FaCalendarPlus className="me-2" />
                    Registrar Bitácora
                </div>
            }
            submitButton={
                <Button
                    className="btn-textual btn-azul me-2"
                    type="submit"
                    disabled={loading}
                >
                    <FaCalendarPlus className="me-2" />
                    Registrar
                </Button>
            }
            formFields={formFields}
            formData={formData}
            handleSubmit={handleSubmit}
        />
    );
};

export default BitacoraModal;
