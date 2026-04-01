import React, { useEffect, useState } from "react";
import { Button, Col, Form, OverlayTrigger, Row, Tooltip } from 'react-bootstrap';
import { FaUsers } from "react-icons/fa";
import { FaHashtag, FaHeartPulse } from "react-icons/fa6";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import SolicitudService from "../../services/SolicitudService";
import TasaMortService from "../../services/TasaMortService";
import '../../styles/botones_colores.css';
import '../../styles/botones_flotantes.css';
import '../../styles/slider.css';
import '../../styles/texto.css';
import GenerarTabla from "../GenerarTabla";
import EditarCriticidad from './EditarCriticidadModal';
//import { getTasaMort } from "./TasasMortalidad";

function IndiceCriticidad({ pacientesFiltrados, handleShowProfile }) {
    // --- Variables ---
    const { token } = useAuth();
    const solicitudService = new SolicitudService(token);
    const tasaMortService = new TasaMortService(token);

    const tProm = 0.498232435;
    const nProm = 2.5;
    const [pesoTasaMort, setPesoTasaMort] = useState(0.5);
    const [dataConIndices, setDataConIndices] = useState([]);
    const [indiceMayor, setIndiceMayor] = useState();

    const [showModal, setShowModal] = useState(false);

    // --- Funciones y Hooks ---
    useEffect(() => {
        calcularIndiceCriticidad();
    }, [pacientesFiltrados]);

    const handleSliderChange = (e) => {
        setPesoTasaMort(parseFloat(e.target.value));
    };

    const handleSliderCommit = () => {
        calcularIndiceCriticidad();
    };

    const handlexd = () => {
        calcularIndiceCriticidad();
    }

    const handleCloseModal = () => {
        setShowModal(false);
      };

    //Funcion que obtiene las tasas de mortalidad de los cie10
    const getTasaMort = async (rut) => {
        let tasaMortAcum = 0;
        const paciente = pacientesFiltrados.find(p => p.rut === rut);

        if (paciente && paciente.diagnosticos) {
            if (paciente.diagnosticos.length > 0) {
                const tasasPromises = paciente.diagnosticos.map(async diagnostico => {
                    try{
                        //let response;
                        const cie10 = diagnostico.cie10;

                        //Se obtiene la tasa de mortalidad
                        const response = await tasaMortService.getTasaMortByCie10(cie10)


                        //caso en donde no en que la tasa no se encuentra en la base de datos
                        return response.data.length === 0 ? 0 : parseFloat(response.data[0].norm);
                    }
                    catch (error){
                        console.error(error);
                        return 0;
                    }
                    
                });
                // espera a que se devuelvan todas las promesas
                const tasas = await Promise.all(tasasPromises);

                // Se suman todas las tasas de mortalidad
                tasaMortAcum = tasas.reduce((acum, tasa) => acum + tasa, 0);

            }
        }
        //console.log(tasaMortAcum)
        return tasaMortAcum;
    }

    const calcularIndiceCriticidad = async () => {
        try {
            const resultados = await Promise.all(pacientesFiltrados.map(async (paciente) => {
                let solicitudesPendientes = 0;
                if (paciente.solicitudes && paciente.solicitudes.length > 0) {
                    try {
                        const todasSolicitudes = await solicitudService.getSolicitudesByRut(paciente.rut);
                        const solicitudesPendientesArray = todasSolicitudes.data.filter(solicitud => solicitud.estado === 0);
                        solicitudesPendientes = solicitudesPendientesArray.length;
                    } catch (error) {
                        showNotification(NOTIFICATION_MESSAGES.CRITICOS_SOLS_ERROR, NOTIFICATION_TYPES.ERROR);
                        solicitudesPendientes = 0;
                    }
                }

                let tasaMortalidadAcum = 0;
                if (paciente.diagnosticos && paciente.diagnosticos.length > 0) {
                    try {
                        tasaMortalidadAcum = await getTasaMort(paciente.rut);
                    } catch (error) {
                        showNotification(NOTIFICATION_MESSAGES.CRITICOS_DIAG_ERROR, NOTIFICATION_TYPES.ERROR);
                        tasaMortalidadAcum = 0;
                    }
                }

                const indice = calculoIndice(tasaMortalidadAcum, solicitudesPendientes).toFixed(3);
                return {
                    ...paciente,
                    indiceCriticidad: indice,
                    numSolicitudesPendientes: solicitudesPendientes,
                    tasa: tasaMortalidadAcum
                };
            }));
            setDataConIndices(resultados);
        } catch (error) {
            console.error('Error al calcular el índice de criticidad:', error);
        }
    };





    const calculoIndice = (tasaMort, numSolPend) => {
        const numerador = pesoTasaMort * tasaMort + (1 - pesoTasaMort) * numSolPend
        const denominador = pesoTasaMort * tProm + (1 - pesoTasaMort) * nProm
        return numerador / denominador
    }

    const columnas = [
        { titulo: 'Criticidad', campo: 'indiceCriticidad' },
        { titulo: 'RUT', campo: 'rut' },
        {
            titulo: 'Nombre',
            campo: (fila) => (
                <div style={{ textAlign: 'justify' }}>
                    {fila.nombres} {fila.apellidos}
                </div>
            ),
            campo2: 'apellidos'
        },
        {
            titulo: 'Diagnóstico',
            campo: (fila) => (
                <OverlayTrigger
                    key={fila.rut}
                    placement="top"
                    overlay={<Tooltip><FaHeartPulse /> : {fila.tasa.toFixed(3)}</Tooltip>}
                >
                    <span>
                        {fila.diagnosticos.length > 0
                            ? fila.diagnosticos.map((diagnostico, index) => (
                                `${diagnostico.cie10}`
                            )).join(', ')
                            : "S/D"}
                    </span>
                </OverlayTrigger>
            ),
            campo2: 'diagnosticos'
        },
        { titulo: <FaHashtag />, campo: 'numSolicitudesPendientes' }
    ];

    // --- Renderizado ---
    return (
        <div className="row">
            <div className="col-md-9">
                <h2 className="txt-title" style={{ color: '#8774A3' }}>
                    <FaUsers className="me-2" />Pacientes Críticos
                </h2>
                <GenerarTabla
                    columnas={columnas}
                    datos={dataConIndices}
                    ordenInicial={{ columna: 'indiceCriticidad', direccion: 'desc' }}
                    handleRowClick={handleShowProfile}
                    paginador="paginador-morado"
                />
            </div>
            <div className="col-md-3">
                <div className="sticky-top" style={{ top: '140px' }}>
                    <p className="text-start" >Ajuste el impacto de las tasas de mortalidad y el número de solicitudes pendientes en el cálculo del índice de criticidad:</p>
                    <Form.Group controlId="formSlider">
                        <Row>
                            <Col xs='2'>
                                <OverlayTrigger
                                    placement="top"
                                    overlay={<Tooltip id="tooltip-hashtag">Número de solicitudes pendientes</Tooltip>}
                                >
                                    <div>
                                        <FaHashtag /> {(100 - 100 * pesoTasaMort).toFixed(0)}%
                                    </div>
                                </OverlayTrigger>
                            </Col>
                            <Col xs='8'>
                                <Form.Range
                                    value={pesoTasaMort}
                                    onChange={handleSliderChange} // Cambia el valor de la variable pesoTasaMort
                                    onMouseUp={handleSliderCommit} // No ejecuta calcularIndiceCriticidad hasta que suelte el slider
                                    onTouchEnd={handleSliderCommit}
                                    min={0}
                                    max={1}
                                    step={0.01}
                                    aria-label="Peso Tasa Mortalidad"
                                />
                            </Col>
                            <Col xs='2'>
                                <OverlayTrigger
                                    placement="top"
                                    overlay={<Tooltip id="tooltip-heart">Tasa de mortalidad del diagnóstico</Tooltip>}
                                >
                                    <div>
                                        <FaHeartPulse /> {(100 * pesoTasaMort).toFixed(0)}%
                                    </div>
                                </OverlayTrigger>
                            </Col>
                        </Row>
                    </Form.Group>
                </div>
            </div>
            <EditarCriticidad
                show={showModal}
                onHide={handleCloseModal}
            />

            <div>
                <OverlayTrigger
                    placement="left"
                    trigger={["hover", "focus"]}
                    overlay={<Tooltip id="tooltip-create">Configurar tasas</Tooltip>}
                >
                    <div className="contenedor-flotantes-der">
                        <Button
                            className="btn-central btn-morado"
                            onClick={() => setShowModal(true)}
                        >
                            <FaHeartPulse size={32}/>
                        </Button>
                    </div>
                </OverlayTrigger>
            </div>
        </div>

        
    );
}

export default IndiceCriticidad;