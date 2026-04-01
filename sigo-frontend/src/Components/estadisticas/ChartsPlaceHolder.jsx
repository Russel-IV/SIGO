import React, { useEffect, useState } from 'react';
import { Button, ButtonGroup } from 'react-bootstrap';
import { FaChartBar } from "react-icons/fa";
import 'react-toastify/dist/ReactToastify.css';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from "../../auth/AuthContext";
import PacienteService from '../../services/PacienteService';
import SolicitudService from '../../services/SolicitudService';
import TicketService from '../../services/TicketService';
import '../../styles/botones_toggle.css';
//Funciones para manipular la data de las graficas
import FuncionesGraficas from './funcionesCalculo/FuncionesGraficas';

/*¿Qué gráficas se necesitan?
1) Barras: cantidad de incidencias por tipo de cáncer.
2) Barras: cantidad de comites por unidad.
3) : Numero de pacientes por etapa de la ruta oncológica.
4) Contraposicion de pacientes fallecidos / estables
*/

// Reordenar despues un poco la ptm

const ChartsPlaceHolder = () => {

    const { token } = useAuth();

    // Services
    const pacienteService = new PacienteService(token);
    const ticketService = new TicketService(token);
    const solicitudService = new SolicitudService(token);

    
    const [dataGraficoTres, setDataGraficoTres] = useState([]);

    // Variables en general
    const [gesMode, setGesMode] = useState(false);
    const [pacientes, setPacientes] = useState([]);
    const [comites, setComites] = useState([]);
    const [solicitudes, setSolicitudes] = useState([]);

    




// -------------------- Variables para las graficas Normales ---------------
    // Variables grafica 1
    const [dataGraficoUno, setDataGraficoUno] = useState([]);
    const [dataGraficoUnoAnual, setDataGraficoUnoAnual] = useState([]); //Anual 
    const [dataGraficoUnoBi, setDataGraficoUnoBi] = useState([]); //Bimestral
    const [dataGraficoUnoTri, setDataGraficoUnoTri] = useState([]); //Trimestral

    const [inputDiagnostico, setInputDiagnostico] = useState("");
    const [inputAnio, setInputAnio] = useState("");
    const isButtonEnabled = inputDiagnostico.trim() !== "" && inputAnio.trim() !== "";

    const [selectedButton, setSelectedButton] = useState(null);

    // Variables grafica 2
    const [dataGraficoDos, setDataGraficoDos] = useState([]);
    const [dataGraficoDosAnual, setDataGraficoDosAnual] = useState([]); //Anual 
    const [dataGraficoDosBi, setDataGraficoDosBi] = useState([]); //Bimestral
    const [dataGraficoDosTri, setDataGraficoDosTri] = useState([]); //Trimestral

    const [inputUnidad, setInputUnidad] = useState("");
    const isButtonEnabledDos = inputAnio.trim() !== "";
    const [selectedButtonDos, setSelectedButtonDos] = useState(null);



    // Variables grafica 4
    const [dataGraficoCuatro, setDataGraficoCuatro] = useState([]); //Data para el grafico
    const [dataGraficoCuatroAnual, setDataGraficoCuatroAnual] = useState([]); //Anual 
    const [dataGraficoCuatroBi, setDataGraficoCuatroBi] = useState([]); //Bimestral
    const [dataGraficoCuatroTri, setDataGraficoCuatroTri] = useState([]); //Trimestral

    const isButtonEnabledCuatro = inputAnio.trim() !== "";
    const [selectedButtonCuatro, setSelectedButtonCuatro] = useState(null);

    // Variables para modificar el tipo/periodo del grafico
    const [tipoGrafico, setTipoGrafico] = useState('1'); //Selector del tipo de gráfica
// -------------------- hasta aquí ---------------


// -------------------- Variables para las graficas GES ---------------

    //Variables para la grafica 1: numero total de prestaciones ges solicitadas por cada medico
    const [dataGraficoUnoGes, setDataGraficoUnoGes] = useState([]);
    const [dataGraficoUnoAnualGes, setDataGraficoUnoAnualGes] = useState([]); //Anual 
    const [dataGraficoUnoBiGes, setDataGraficoUnoBiGes] = useState([]); //Bimestral
    const [dataGraficoUnoTriGes, setDataGraficoUnoTriGes] = useState([]); //Trimestral

    const isButtonEnabledUnoGes = inputAnio.trim() !== "";
    const [selectedButtonUnoGes, setSelectedButtonUnoGes] = useState(null);

    //Variables para la grafica 2: numero total de prestaciones COMPLETADAS
    const [dataGraficoDosGes, setDataGraficoDosGes] = useState([]);
    const [dataGraficoDosAnualGes, setDataGraficoDosAnualGes] = useState([]); //Anual 
    const [dataGraficoDosBiGes, setDataGraficoDosBiGes] = useState([]); //Bimestral
    const [dataGraficoDosTriGes, setDataGraficoDosTriGes] = useState([]); //Trimestral

    const [selectedButtonDosGes, setSelectedButtonDosGes] = useState(null);

    //Variables para la grafica 3: numero total de prestaciones VENCIDAS
    const [dataGraficoTresGes, setDataGraficoTresGes] = useState([]);
    const [dataGraficoTresAnualGes, setDataGraficoTresAnualGes] = useState([]); //Anual 
    const [dataGraficoTresBiGes, setDataGraficoTresBiGes] = useState([]); //Bimestral
    const [dataGraficoTresTriGes, setDataGraficoTresTriGes] = useState([]); //Trimestral

    const [selectedButtonTresGes, setSelectedButtonTresGes] = useState(null);

    // Variables para modificar el tipo/periodo del grafico
    const [tipoGraficoGes, setTipoGraficoGes] = useState('1'); //Selector del tipo de gráfica
// -------------------- hasta aquí ---------------



    //La piedra angular
    const funcionesGraficas = new FuncionesGraficas();
    


    useEffect(() => { 

        // Supongamos que `dataTotal` es la respuesta del servicio con el JSON proporcionado.
        pacienteService.getDataUltimoAnio()
        .then(response => {
            const dataTotal = response.data;

            // Extraer y asignar cada conjunto de datos a una variable específica
            setDataGraficoCuatro(dataTotal.dataAnual);
            setDataGraficoCuatroAnual(dataTotal.dataAnual);
            setDataGraficoCuatroBi(dataTotal.dataBimestral);
            setDataGraficoCuatroTri(dataTotal.dataTrimestral);

            setSelectedButtonCuatro('anual');
        })
        .catch(error => {
            console.error("Error fetching data:", error);
        });

        ticketService.getTicketsPorUnidad()
            .then(response => response.data)
            .then(data => {
                const transformedArray = Object.entries(data).map(([key, value]) => ({
                    unidad: key,
                    count: value
                }));
                setDataGraficoDos(transformedArray);
            })
            .catch(error => console.error("Error al cargar el JSON:", error));
        
        pacienteService.getPacientesPorDiagnostico()
        .then(response => {
            const dataTotalUno = response.data;
            console.log(dataTotalUno);

            // Extraer y asignar cada conjunto de datos a una variable específica
            setDataGraficoUno(dataTotalUno.dataAnual);
            setDataGraficoUnoAnual(dataTotalUno.dataAnual);
            setDataGraficoUnoBi(dataTotalUno.dataBimestral);
            setDataGraficoUnoTri(dataTotalUno.dataTrimestral);
            setSelectedButton('anual')


        })
        .catch(error => {
            console.error("Error fetching data:", error);
        });

        console.log('dataGraficoUno', dataGraficoUno);

        pacienteService.getPacientesPorEtapa()
            .then(response => response.data)
            .then(data => {
                const transformedArray = Object.entries(data).map(([key, value]) => ({
                    etapa: key,
                    count: value
                }));
                setDataGraficoTres(transformedArray);
            })
            .catch(error => console.error("Error al cargar el JSON:", error));

        solicitudService.getAllSolicitudes()
        .then(response => response.data)
        .then(solicitudes => {
            setSolicitudes(solicitudes);
            const dataTotal = funcionesGraficas.unoDataUltimoAnioGes(solicitudes,2024);
            setDataGraficoUnoGes(dataTotal.dataAnual);
            setDataGraficoUnoAnualGes(dataTotal.dataAnual);
            setDataGraficoUnoBiGes(dataTotal.dataBimestral);
            setDataGraficoUnoTriGes(dataTotal.dataTrimestral);
            setSelectedButtonUnoGes('anual');

            const dataTotal2 = funcionesGraficas.dosDataUltimoAnioGes(solicitudes, 2024);
            setDataGraficoDosGes(dataTotal2.dataAnual);
            setDataGraficoDosAnualGes(dataTotal2.dataAnual);
            setDataGraficoDosBiGes(dataTotal2.dataBimestral);
            setDataGraficoDosTriGes(dataTotal2.dataTrimestral);
            setSelectedButtonDosGes('anual');

            const dataTotal3 = funcionesGraficas.tresDataUltimoAnioGes(solicitudes, 2024);
            setDataGraficoTresGes(dataTotal3.dataAnual);
            setDataGraficoTresAnualGes(dataTotal3.dataAnual);
            setDataGraficoTresBiGes(dataTotal3.dataBimestral);
            setDataGraficoTresTriGes(dataTotal3.dataTrimestral);
            setSelectedButtonTresGes('anual');

        })
        .catch(error => console.error("Error al cargar el JSON:", error));
    }, []);




    const actualizarDataUno = async () => {

        try {
            const dataTotal = (await pacienteService.getPacientesPorDiagnostico(inputAnio, inputDiagnostico)).data;
            setDataGraficoUno(dataTotal.dataAnual);
            setDataGraficoUnoAnual(dataTotal.dataAnual);
            setDataGraficoUnoBi(dataTotal.dataBimestral);
            setDataGraficoUnoTri(dataTotal.dataTrimestral);

            setSelectedButton('anual');
        } catch (error) {
            console.log(error);
        }
    }

    const actualizarDataDos = async () => {

        try {
            const response = (await ticketService.getTicketsPorUnidad(inputAnio)).data
            // Problema, si no hay ningun comité, retorna un array vacío y la grafica no muestra nada.
            const transformedArray = Object.entries(response).map(([key, value]) => ({
                unidad: key,
                count: value
            }));
            setDataGraficoDos(transformedArray);

        } catch (error) {
            console.log(error);
        }
    }

    // Para la Gráfica 4
    const actualizarDataCuatro = async () => {

        try {
            const dataTotal = (await pacienteService.getDataUltimoAnio(inputAnio)).data;
            console.log('debug fallecidos', dataTotal);
            /* La data bimestral y semestral está en el formato incorrecto */
            setDataGraficoCuatro(dataTotal.dataAnual);
            setDataGraficoCuatroAnual(dataTotal.dataAnual);
            setDataGraficoCuatroBi(dataTotal.dataBimestral);
            setDataGraficoCuatroTri(dataTotal.dataTrimestral);

            setSelectedButtonCuatro('anual');
        } catch (error) {
            console.log(error);
        }
    }

    // Gráfica 1 GES

    const actualizarDataUnoGes = async () => {
        try{
            const anio = inputAnio;
            const dataTotal = funcionesGraficas.unoDataUltimoAnioGes(solicitudes,anio);
            setDataGraficoUnoGes(dataTotal.dataAnual);
            setDataGraficoUnoAnualGes(dataTotal.dataAnual);
            setDataGraficoUnoBiGes(dataTotal.dataBimestral);
            setDataGraficoUnoTriGes(dataTotal.dataTrimestral);
            setSelectedButtonUnoGes('anual');
        } catch (error) {
            console.log(error);
        }
    }



    // Grafica 2 GES
    const actualizarDataDosGes = async () => {
        try {
            const anio = inputAnio;
            const dataTotal = funcionesGraficas.dosDataUltimoAnioGes(solicitudes,anio);
            setDataGraficoDosGes(dataTotal.dataAnual);
            setDataGraficoDosAnualGes(dataTotal.dataAnual);
            setDataGraficoDosBiGes(dataTotal.dataBimestral);
            setDataGraficoDosTriGes(dataTotal.dataTrimestral);

            setSelectedButtonDosGes('anual');
        } catch (error) {
            console.log(error);
        }
    }

    // Grafica 3 GES
    const actualizarDataTresGes = async () => {
        try {
            const anio = inputAnio;
            const dataTotal = funcionesGraficas.tresDataUltimoAnioGes(solicitudes,anio);
            setDataGraficoTresGes(dataTotal.dataAnual);
            setDataGraficoTresAnualGes(dataTotal.dataAnual);
            setDataGraficoTresBiGes(dataTotal.dataBimestral);
            setDataGraficoTresTriGes(dataTotal.dataTrimestral);

            setSelectedButtonTresGes('anual');
        } catch (error) {
            console.log(error);
        }
    }


    return(
        <div className='container mt-5'>
            <h2 className="txt-title" style={{ color: '#8774A3' }}>
                <FaChartBar className="me-2" />Gráficas de Incidencias
            </h2>

            
            {/* Botón para activar el modo GES, como si fuera darkmode*/}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button 
                    onClick={() => setGesMode(!gesMode)} 
                    className={`tgl mb-3 ges-button ${gesMode ? '' : 'active'}`}
                >
                    <span className="slider" />
                    <span className="text">{gesMode ? 'GES' : 'GES'}</span>
                </Button>
            </div>

            {/*<button onClick={ () => funcionesGraficas.generarInforme(solicitudes,2024,token)}>Generar Informe</button>*/}




            <button onClick={() => { setGesMode(!gesMode) }} className="btn-ges">GES</button>

            {/* Esta sección es para los Graficos de la Hdu 12*/}
            {gesMode == false && (
            <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', position: 'relative' }}>
    
                    {/* Grupo de botones centrado */}
                    <ButtonGroup className="button-group">
                        <Button 
                            onClick={() => setTipoGrafico('1')} 
                            className={`tgl tgl-verde ${tipoGrafico === '1' ? 'active' : ''}`}
                            aria-pressed={tipoGrafico === '1'}
                        >
                            <FaChartBar className="me-1" /> Diagnóstico
                        </Button>
                        <Button 
                            onClick={() => setTipoGrafico('2')} 
                            className={`tgl tgl-naranjo ${tipoGrafico === '2' ? 'active' : ''}`}
                            aria-pressed={tipoGrafico === '2'}
                        >
                            <FaChartBar className="me-1" /> Unidad
                        </Button>
                        <Button 
                            onClick={() => setTipoGrafico('3')} 
                            className={`tgl tgl-morado ${tipoGrafico === '3' ? 'active' : ''}`}
                            aria-pressed={tipoGrafico === '3'}
                        >
                            <FaChartBar className="me-1" /> Etapa
                        </Button>
                        <Button 
                            onClick={() => setTipoGrafico('4')} 
                            className={`tgl tgl-rojo ${tipoGrafico === '4' ? 'active' : ''}`}
                            aria-pressed={tipoGrafico === '4'}
                        >
                            <FaChartBar className="me-1" /> Fallecidos
                        </Button>
                        
                    </ButtonGroup>
                    
                </div>

                {/*Btones grafico 1 */}
                {/* Contenedor de botones a la izquierda en columna */}
                {tipoGrafico === '1' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '1rem' }}>
                        {/* Contenedor de botones a la izquierda en columna */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className={`tgl tgl-rojo ${selectedButton === 'anual' ? 'active' : ''}`} onClick={() => { setDataGraficoUno(dataGraficoUnoAnual); setSelectedButton('anual');}}>Anual</button>
                            <button className={`tgl tgl-azul ${selectedButton === 'bimestral' ? 'active' : ''}`} onClick={() => { setDataGraficoUno(dataGraficoUnoBi); setSelectedButton('bimestral'); }}>Bimestral</button>
                            <button className={`tgl tgl-verde ${selectedButton === 'trimestral' ? 'active' : ''}`} onClick={() => { setDataGraficoUno(dataGraficoUnoTri); setSelectedButton('trimestral'); }}>Trimestral</button>
                        </div>
                    
                        {/* Contenedor de inputs a la derecha */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                className='input'
                                placeholder='Diagnóstico C10'
                                type='text'
                                value={inputDiagnostico}
                                onChange={(e) => setInputDiagnostico(e.target.value)}
                            />
                            <input
                                className='input'
                                type="number"
                                min="1900"
                                max="2100"
                                placeholder="Año"
                                value={inputAnio}
                                onChange={(e) => setInputAnio(e.target.value)}
                            />
                            <button className='btn-guardar' disabled={!isButtonEnabled} onClick={actualizarDataUno}>Guardar Configuración</button>
                        </div>
                    </div>
                )}

                {/*botones grafico 2*/ }
                {tipoGrafico === '2' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '1rem' }}>
                        {/* Contenedor de inputs a la derecha */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                className='input'
                                type="number"
                                min="1900"
                                max="2100"
                                placeholder="Año"
                                value={inputAnio}
                                onChange={(e) => setInputAnio(e.target.value)}
                            />
                            <button className='btn-guardar' disabled={!isButtonEnabledDos} onClick={actualizarDataDos}>Guardar Configuración</button>
                        </div>
                    </div>
                )}

             
                

                {/*botones grafico 4*/ }
                {tipoGrafico === '4' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '1rem' }}>
                        {/* Contenedor de botones a la izquierda en columna */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className={`tgl tgl-rojo ${selectedButtonCuatro === 'anual' ? 'active' : ''}`} onClick={() => { setDataGraficoCuatro(dataGraficoCuatroAnual); setSelectedButtonCuatro('anual');}}>Anual</button>
                            <button className={`tgl tgl-azul ${selectedButtonCuatro === 'bimestral' ? 'active' : ''}`} onClick={() => { setDataGraficoCuatro(dataGraficoCuatroBi); setSelectedButtonCuatro('bimestral'); }}>Bimestral</button>
                            <button className={`tgl tgl-verde ${selectedButtonCuatro === 'trimestral' ? 'active' : ''}`} onClick={() => { setDataGraficoCuatro(dataGraficoCuatroTri); setSelectedButtonCuatro('trimestral'); }}>Trimestral</button>
                        </div>
                    
                        {/* Contenedor de inputs a la derecha */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                className='input'
                                type="number"
                                min="1900"
                                max="2100"
                                placeholder="Año"
                                value={inputAnio}
                                onChange={(e) => setInputAnio(e.target.value)}
                            />
                            <button className='btn-guardar' disabled={!isButtonEnabledCuatro} onClick={actualizarDataCuatro}>Guardar Configuración</button>
                        </div>
                    </div>
                )}

                

                {/* Renderizado condicional del gráfico */}

                <div style={{ width: '100%'}}>

                    <ResponsiveContainer width="100%" aspect={2}>
                        {/* Grafico 1: Incidencias por tipo de cáncer */}
                        {tipoGrafico === '1' && (
                            <LineChart data={dataGraficoUno}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="mes" tick={{fontSize: 10}} label={{value: 'weed'}}/>
                                <YAxis />
                                <Legend />
                                <Line type="monotone" dataKey="diagnosticos" stroke='#29c5b3'/>

                            </LineChart>
                        )}

                        {/* Grafico 2: Comites por unidad */}
                        {tipoGrafico === '2' && (
                            <BarChart data={dataGraficoDos}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="unidad" tick={{fontSize: 10}}/>
                                <YAxis />
                                <Bar dataKey="count" fill='#ffa84c'/>

                            </BarChart>
                        )}

                        {/* Grafico 3: Pacientes por etapa */}
                        {tipoGrafico === '3' && (
                            <BarChart data={dataGraficoTres}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="etapa" tick={{fontSize: 10}}/>
                                <YAxis />
                                <Bar dataKey="count" fill='#8884d8'/>

                            </BarChart>
                        )}

                        {/* Grafico 4: Pacientes vivos vs fallecidos */}
                        {tipoGrafico === '4' && (

                            <LineChart data={dataGraficoCuatro}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="mes" tick={{fontSize: 10}}/>
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="registrados" stroke='#29c5b3'/>
                                <Line type="monotone" dataKey="fallecidos" stroke='#ff0000' />
                            </LineChart>
                        )}
                    </ResponsiveContainer>

                </div>
                

            </div>
            )}

            {/* Esta sección es para los Graficos GES de la HdD 25*/}
            {gesMode === true && (
            <div>

                <div>
                    <ButtonGroup className="button-group mb-4">
                        <Button
                            onClick={() => setTipoGraficoGes('1')}
                            className={`tgl tgl-verde ${tipoGraficoGes === '1' ? 'active' : ''}`}
                            aria-pressed={tipoGraficoGes === '1'}
                        >
                            <FaChartBar className="me-1" /> Prestaciones
                        </Button>
                        <Button
                            onClick={() => {setTipoGraficoGes('2')}}
                            className={`tgl tgl-naranjo ${tipoGraficoGes === '2' ? 'active' : ''}`}
                            aria-pressed={tipoGraficoGes === '2'}
                        >
                            <FaChartBar className="me-1" /> Completadas
                        </Button>
                        <Button
                            onClick={() => {setTipoGraficoGes('3')}}
                            className={`tgl tgl-rojo ${tipoGraficoGes === '3' ? 'active' : ''}`}
                            aria-pressed={tipoGraficoGes === '3'}
                        >
                            <FaChartBar className="me-1" /> Vencidas
                        </Button>
                    </ButtonGroup>
                </div>

                {/* Botones gráfico 1 GES */}
                {/* Contenedor de botones a la izquierda en columna */}
                {tipoGraficoGes === '1' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '1rem' }}>
                        {/* Contenedor de botones a la izquierda en columna */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className={`tgl tgl-rojo ${selectedButtonUnoGes === 'anual' ? 'active' : ''}`} onClick={() => { setDataGraficoUnoGes(dataGraficoUnoAnualGes); setSelectedButtonUnoGes('anual');}}>Anual</button>
                            <button className={`tgl tgl-azul ${selectedButtonUnoGes === 'bimestral' ? 'active' : ''}`} onClick={() => { setDataGraficoUnoGes(dataGraficoUnoBiGes); setSelectedButtonUnoGes('bimestral'); }}>Bimestral</button>
                            <button className={`tgl tgl-verde ${selectedButtonUnoGes === 'trimestral' ? 'active' : ''}`} onClick={() => { setDataGraficoUnoGes(dataGraficoUnoTriGes); setSelectedButtonUnoGes('trimestral'); }}>Trimestral</button>
                        </div>
                    
                        {/* Contenedor de inputs a la derecha */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                className='input'
                                type="number"
                                min="1900"
                                max="2100"
                                placeholder="Año"
                                value={inputAnio}
                                onChange={(e) => setInputAnio(e.target.value)}
                            />
                            <button className='btn-guardar' disabled={!isButtonEnabledUnoGes} onClick={actualizarDataUnoGes}>Guardar Configuración</button>
                        </div>
                    </div>
                )}

                {/* Botones gráfico 2 GES */}
                {/* Contenedor de botones a la izquierda en columna */}
                {tipoGraficoGes === '2' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '1rem' }}>
                        {/* Contenedor de botones a la izquierda en columna */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className={`tgl tgl-rojo ${selectedButtonDosGes === 'anual' ? 'active' : ''}`} onClick={() => { setDataGraficoDosGes(dataGraficoDosAnualGes); setSelectedButtonDosGes('anual');}}>Anual</button>
                            <button className={`tgl tgl-azul ${selectedButtonDosGes === 'bimestral' ? 'active' : ''}`} onClick={() => { setDataGraficoDosGes(dataGraficoDosBiGes); setSelectedButtonDosGes('bimestral'); }}>Bimestral</button>
                            <button className={`tgl tgl-verde ${selectedButtonDosGes === 'trimestral' ? 'active' : ''}`} onClick={() => { setDataGraficoDosGes(dataGraficoDosTriGes); setSelectedButtonDosGes('trimestral'); }}>Trimestral</button>
                        </div>
                    
                        {/* Contenedor de inputs a la derecha */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                className='input'
                                type="number"
                                min="1900"
                                max="2100"
                                placeholder="Año"
                                value={inputAnio}
                                onChange={(e) => setInputAnio(e.target.value)}
                            />
                            <button className='btn-guardar' disabled={!isButtonEnabledUnoGes} onClick={actualizarDataDosGes}>Guardar Configuración</button>
                        </div>
                    </div>
                )}

                {/* Botones gráfico 3 GES */}
                {/* Contenedor de botones a la izquierda en columna */}
                {tipoGraficoGes === '3' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '1rem' }}>
                        {/* Contenedor de botones a la izquierda en columna */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className={`tgl tgl-rojo ${selectedButtonTresGes === 'anual' ? 'active' : ''}`} onClick={() => { setDataGraficoTresGes(dataGraficoTresAnualGes); setSelectedButtonTresGes('anual');}}>Anual</button>
                            <button className={`tgl tgl-azul ${selectedButtonTresGes === 'bimestral' ? 'active' : ''}`} onClick={() => { setDataGraficoTresGes(dataGraficoTresBiGes); setSelectedButtonTresGes('bimestral'); }}>Bimestral</button>
                            <button className={`tgl tgl-verde ${selectedButtonTresGes === 'trimestral' ? 'active' : ''}`} onClick={() => { setDataGraficoTresGes(dataGraficoTresTriGes); setSelectedButtonTresGes('trimestral'); }}>Trimestral</button>
                        </div>
                    
                        {/* Contenedor de inputs a la derecha */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                className='input'
                                type="number"
                                min="1900"
                                max="2100"
                                placeholder="Año"
                                value={inputAnio}
                                onChange={(e) => setInputAnio(e.target.value)}
                            />
                            <button className='btn-guardar' disabled={!isButtonEnabledUnoGes} onClick={actualizarDataTresGes}>Guardar Configuración</button>
                        </div>
                    </div>
                )}

                {/* Renderizado condicional del gráfico */}

                <ResponsiveContainer width="100%" aspect={2}>
                    {/* Grafico 1: Prestaciones totales x medico */}
                    {tipoGraficoGes === '1' && (
                        <LineChart data={dataGraficoUnoGes}>
                            <CartesianGrid strokeDasharray="3 3"/>
                            <XAxis dataKey="mes" tick={{fontSize: 10}}/>
                            <YAxis />
                            <Legend/>
                            <Line type="monotone" dataKey="count" stroke='#29c5b3' name="Prestaciones totales durante el año"/>
                            
                        </LineChart>
                    )}

                    {/* Grafico 2: Prestaciones completadas dentro del plazo */}
                    {tipoGraficoGes === '2' && (
                        <LineChart data={dataGraficoDosGes}>
                            <CartesianGrid strokeDasharray="3 3"/>
                            <XAxis dataKey="mes" tick={{fontSize: 10}}/>
                            <YAxis />
                            <Legend/>
                            <Line type="monotone" dataKey="count" stroke='#ffa84c' name="Prestaciones completadas durante el año"/>
                            
                        </LineChart>
                    )}

                    {/* Grafico 3: Prestaciones vencidas */}
                    {tipoGraficoGes === '3' && (
                        <LineChart data={dataGraficoTresGes}>
                            <CartesianGrid strokeDasharray="3 3"/>
                            <XAxis dataKey="mes" tick={{fontSize: 10}}/>
                            <YAxis />
                            <Legend/>
                            <Line type="monotone" dataKey="count" stroke='#ff0000' name="Prestaciones vencidas durante el año"/>
                            
                        </LineChart>
                    )}
                </ResponsiveContainer>

                <button onClick={ () => funcionesGraficas.generarInforme(solicitudes,2024,token)}>Generar Informe</button>
            </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center',justifyContent: 'flex-end', gap: '10px' }}>
                <button className='btn-guardar' onClick={ () => funcionesGraficas.generarInforme(solicitudes,2024,token)}>Generar Informe</button>

            </div>
                
            
            
        </div>

        
        
    );
}

export default ChartsPlaceHolder;