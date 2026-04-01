import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import React, { useEffect, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import { FaDove, FaFileCsv, FaPerson, FaPersonCirclePlus } from "react-icons/fa6";
import { TbHexagonLetterDFilled, TbHexagonLetterGFilled, TbHexagonLetterS, TbHexagonLetterT, TbHexagonLetterTFilled } from "react-icons/tb";
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from '../../auth/AuthContext';
import usePerfilPaciente from '../../hooks/usePerfilPaciente';
import ExportService from "../../services/DataExport";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import PacienteService from '../../services/PacienteService';
import '../../styles/botones_colores.css';
import '../../styles/botones_flotantes.css';
import '../../styles/texto.css';
import Filtro, { opcionesEtapaRuta2, opcionesGes } from "../Filtro";
import GenerarTabla from "../GenerarTabla";
import Notification from '../Notification';
import PatientModal from './PatientModal';

export const FichasPacientes = () => {
  // --- Variables ---
  const [showModal, setShowModal] = useState(false);
  const [pacientes, setPacientes] = useState([]);
  const [filtroRut, setFiltroRut] = useState('');
  const [filtroNombre, setFiltroNombre] = useState('');
  const [filtroApellido, setFiltroApellido] = useState('');
  const [filtroEtapa, setFiltroEtapa] = useState('');
  const [filtroDiagnostico, setFiltroDiagnostico] = useState('');
  const [filtroGes, setFiltroGes] = useState('');
  const [pacientesFiltrados, setPacientesFiltrados] = useState([]);
  const { handleShowProfile } = usePerfilPaciente();
  const { token, role, pacientesAsignados} = useAuth();
  const [errorMsg, setError] = useState(null);

  const fetchPacientes = async () => {
    try {
      const pacienteService = new PacienteService(token);
      let response;
      if (role === 'GESTOR' || role === 'LECTOR') {
        // Si es gestor o lector, obtener todos los pacientes
        response = await pacienteService.getAllPacientes();
      } else if (role === 'MEDICO') {
        // Si es médico, pasar los IDs de pacientes asignados
        const ruts = pacientesAsignados;
        response = await pacienteService.getPacientesPorRol(role, ruts);
      } else {
        console.log('Rol de usuario no reconocido.');
      }
      setPacientes(response.data);
      setPacientesFiltrados(response.data);
    } catch (error) {
      console.error('Error fetching de pacientes:', error);
      setError('No se pueden obtener los pacientes en este momento. Inténtalo de nuevo más tarde.');
    }
  };

  // Crea una instancia del servicio con el token del contexto
  const pacienteService = useMemo(() => new PacienteService(token), [token]);

  const handleOpenModal = () => setShowModal(true);
  const handleCloseModal = () => {
    setShowModal(false);
  };
  // --- Funciones y Hooks ---
  useEffect(() => {
    fetchPacientes();
  }, [token, pacienteService]);

  // Filtro
  useEffect(() => {
    const normalizeString = (str) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const filtrados = pacientes.filter((paciente) => {
      // Filtrar por RUT
      const rutCoincide = filtroRut.trim() === '' || paciente.rut.toLowerCase().startsWith(filtroRut.toLowerCase());

      // Filtrar por Nombre
      const nombreCoincide = filtroNombre.trim() === '' ||
        normalizeString(paciente.nombres).toLowerCase().startsWith(normalizeString(filtroNombre).toLowerCase());

      // Filtrar por Apellido
      const apellidoCoincide = filtroApellido.trim() === '' ||
        normalizeString(paciente.apellidos).toLowerCase().startsWith(normalizeString(filtroApellido).toLowerCase());

      // Filtrar por Diagnóstico
      let diagnosticoCoincide = true;
      if (filtroDiagnostico.trim() !== '') {
        diagnosticoCoincide = paciente.diagnosticos.some(diagnostico =>
          diagnostico.cie10.trim() !== '' &&
          normalizeString(diagnostico.cie10).toLowerCase().includes(normalizeString(filtroDiagnostico).toLowerCase())
        );
      }

      // Filtrar por GES
      const gesCoincide =
        filtroGes[0] === 0
          ? paciente.ges === ''
          : filtroGes[0] === 1
            ? paciente.ges !== ''
            : true;
      console.log(filtroGes)

      // Filtrar por Etapa
      const etapaCoincide =
        filtroEtapa.length > 0
        ? filtroEtapa.includes(paciente.etapa)
        : true;

      return rutCoincide && nombreCoincide && apellidoCoincide && diagnosticoCoincide && gesCoincide && etapaCoincide;
    });

    setPacientesFiltrados(filtrados);
  }, [filtroRut, filtroNombre, filtroApellido, filtroDiagnostico, filtroGes, filtroEtapa, pacientes]);

  const camposFiltro = [
    {
      id: 'rut',
      label: 'RUT',
      type: 'text',
      value: filtroRut,
      onChange: e => setFiltroRut(e.target.value),
      placeholder: 'Ingrese un RUT sin puntos y con guión'
    },
    {
      id: 'nombre',
      label: 'Nombre',
      type: 'text',
      value: filtroNombre,
      onChange: e => setFiltroNombre(e.target.value),
      placeholder: 'Ingrese un nombre'
    },
    {
      id: 'apellido',
      label: 'Apellido',
      type: 'text',
      value: filtroApellido,
      onChange: e => setFiltroApellido(e.target.value),
      placeholder: 'Ingrese un apellido'
    },
    {
      id: "etapa",
      label: "Etapa",
      type: "buttonGroup",
      value: filtroEtapa,
      onChange: (values) => setFiltroEtapa(values),
      options: opcionesEtapaRuta2,
    },
    {
      id: 'diagnostico',
      label: 'Diagnóstico',
      type: 'text',
      value: filtroDiagnostico,
      onChange: e => setFiltroDiagnostico(e.target.value),
      placeholder: 'Ingrese el código CIE-10 de un diagnóstico'
    },
    {
      id: "ges",
      label: "GES",
      type: "buttonGroup",
      value: filtroGes,
      onChange: (values) => setFiltroGes(values),
      options: opcionesGes,
    },
  ];

  const handleBuscar = (e) => {
    e.preventDefault();
  };

  const handleReset = () => {
    setFiltroRut('');
    setFiltroNombre('');
    setFiltroApellido('');
    setFiltroDiagnostico('');
    setFiltroGes('');
  };


  //Exportar Fichas de pacientes en csv
  const ExportarPacientes = async () => {
    const exportService = new ExportService(token);

    try {
      const response = await exportService.ExportarPacientes();

      // Verifica si la respuesta es correcta, si no envia el error respectivo
      if (response.status === 200) {
        showNotification(NOTIFICATION_MESSAGES.PACIENTE_DONWLOAD_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
        // Crear un Blob para el PDF
        const url = window.URL.createObjectURL(new Blob([response.data]));

        const nombreArchivo = `Pacientes.csv`; // modifico?
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', nombreArchivo);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      }
    } catch (error) {
      console.error('Error al descargar la lista de pacientes: ', error);
      showNotification(NOTIFICATION_MESSAGES.PACIENTE_DONWLOAD_ERROR, NOTIFICATION_TYPES.ERROR);
    }
  };

  // GenerarTabla
  const columnas = [
    {
      titulo: '',
      campo: (fila) => (
        fila.etapa === 0
        ? <TbHexagonLetterT className='me-2' style={{ color: "#8774A3" }}/>
        : fila.etapa === 1
          ? <TbHexagonLetterDFilled className='me-2' style={{ color: "#8774A3" }}/>
          : fila.etapa === 2
            ? <TbHexagonLetterTFilled className='me-2' style={{ color: "#8774A3" }}/>
            : <TbHexagonLetterS className='me-2' style={{ color: "#8774A3" }}/>
      ),
      campo2: 'etapa'
    },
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
      titulo: "Registro",
      campo: (fila) => fila.fechaIngreso,
      campo2: "fechaIngreso",
    },
    {
      titulo: 'Diagnóstico',
      campo: (fila) => (
        <span>
          {fila.diagnosticos.length > 0
            ? fila.diagnosticos.map((diagnostico, index) => (
                `${diagnostico.cie10}`
              )).join(', ')
            : "S/D"}
        </span>
      ),
      campo2: 'diagnosticos'
    },
    {
      titulo: "",
      campo: (fila) => (
        fila.ges === ""
        ? <></>
        : <TbHexagonLetterGFilled style={{ color: "#FF5E57" }} />
      ),
      campo2: "ges"
    },
    {
      titulo: '',
      campo: (fila) => (
        fila.estado === 0
        ? <></>
        : <FaDove style={{ color: '#FF5E57' }} />
      ),
      campo2: 'estado'
    }
  ];

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-md-4">
          <Filtro
            campos={camposFiltro}
            onBuscar={handleBuscar}
            onReset={handleReset}
          />
        </div>
        <div className="col-md-8">
          <h2 className="txt-title" style={{ color: '#2AC5B3' }}>
            <FaPerson className="me-2" />Fichas Oncológicas
          </h2>
          <GenerarTabla
            columnas={columnas}
            datos={pacientesFiltrados}
            ordenInicial={{ columna: 'fechaIngreso', direccion: 'desc' }}
            handleRowClick={handleShowProfile}
            paginador="paginador-verde"
          />
          {errorMsg && <Notification errorCode={503} />}
        </div>
      </div>

      <div className="contenedor-flotantes-der">
        {role === "GESTOR" &&  (
          <>
            <OverlayTrigger
              placement="left"
              trigger={["hover", "focus"]}
              overlay={<Tooltip id="tooltip-create">Registrar paciente</Tooltip>}
            >
              <Button className="btn-central btn-verde" onClick={handleOpenModal}>
                <FaPersonCirclePlus size={32} />
              </Button>
            </OverlayTrigger>
            <OverlayTrigger
              placement="left"
              trigger={["hover", "focus"]}
              overlay={<Tooltip id="tooltip-create">Descargar fichas oncológicas</Tooltip>}
            >
              <Button
                onClick={ExportarPacientes}
                className="btn-flotante btn-1 btn-verde"
              >
                <FaFileCsv size={24} />
              </Button>
            </OverlayTrigger>
          </>
        )}
      </div>

      <PatientModal
        showModal={showModal}
        handleCloseModal={handleCloseModal}
        fetchPacientes={fetchPacientes}
      />
    </div>
  );
}

export default FichasPacientes;