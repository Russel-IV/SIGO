import { debounce } from 'lodash';
import React, { useCallback, useState } from 'react';
import { Button } from 'react-bootstrap';
import { FaSpinner } from "react-icons/fa";
import { FaHeartPulse } from "react-icons/fa6";
import { IoSend } from "react-icons/io5";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import TasaMortService from '../../services/TasaMortService';
import "../../styles/botones_colores.css";
import "../../styles/botones_flotantes.css";
import GenerarModal from '../GenerarModal';


const EditarCriticidadModal = ({ show, onHide}) => {
  const initialFormData = {
    diagnosticoCIE10: '',
    estimacion: '',
  };

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { token } = useAuth();

  const tasaMortService = new TasaMortService(token);


  // Función de debounce para verificar el diagnóstico en la base de datos (esto permite que no se realicen llamadas innecesarias mientras el usuario escribe)
  const checkDiagnosticoCIE10 = useCallback(
    debounce(async (cie10) => {
      try {
        const response = await tasaMortService.getTasaMortByCie10(cie10);
        if (response.data && response.data.length > 0) {
          setError(''); // Diagnóstico encontrado
        } else {
          setError('El código CIE-10 ingresado no forma parte del repositorio de tasas de mortalidad del MINSAL.');
        }
      } catch (error) {
        console.error('Error al verificar el diagnóstico:', error);
        setError('Hubo un error al verificar el diagnóstico. Intente de nuevo.');
      }
    }, 500), // este es el tiemmpo en ms que espera que el usuario deje de escribir
    []
  );


  // Manjea la validacion de los datos ingresados a los campos
  const handleChange = (event) => {
    const { name, value } = event.target;

    if (value === '') {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
      setError('');
      return;
    }

    // maneja lo que se puede escribir en el campo
    if (name === 'estimacion') {
      const isValidInput = /^(\d*([.,]?\d*)?)?$/.test(value);
      if (!isValidInput) {
        setError('La tasa debe ser un número válido (e.g. 0, 1.23).');
        return;
      }

      // convierte el numero ingresado en flotante
      const numericValue = parseFloat(value.replace(',', '.'));
      if (isNaN(numericValue) || numericValue < 0) {
        setError('La tasa debe ser un número positivo.');
        return;
      } else {
        setError('');
      }
    }

  // Ejecuta el debounce solo cuando se modifica el diagnóstico
    if (name === 'diagnosticoCIE10') {
      checkDiagnosticoCIE10(value);
    }

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };


  // maneja el envio de los datos a la base de datos
  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const { diagnosticoCIE10, estimacion } = formData;

      // Obtener la tasa según el diagnóstico CIE-10
      const response = await tasaMortService.getTasaMortByCie10(diagnosticoCIE10);

      if (response.data && response.data.length > 0) {
        const tasa = response.data[0];
        const updatedTasa = {
          ...tasa,
          est: estimacion.replace(',', '.'), // Actualizar el campo `est` con la nueva estimación
        };

        // Actualizar la tasa en la base de datos
        await tasaMortService.updateTasaMort(tasa.id, updatedTasa);
        console.log('Actualización exitosa:', updatedTasa);
        showNotification(NOTIFICATION_MESSAGES.CRITICOS_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
      } else {
        setError('El diagnóstico CIE-10 no se encuentra en la base de datos.');
      }
    } catch (error) {
      console.error('Error al enviar datos:', error);
      setError('Hubo un error al actualizar la tasa. Intente de nuevo.');
      showNotification(NOTIFICATION_MESSAGES.CRITICOS_ERROR, NOTIFICATION_TYPES.ERROR);
    } finally {
      setLoading(false);
      setFormData(initialFormData);
      onHide();
    }
  };

  const handleClose = () => {
    setFormData(initialFormData);
    setError('');
    onHide();
  };

  const formFields = [
    {
      type: 'text',
      id: 'diagnosticoCIE10',
      label: 'CIE-10',
      name: 'diagnosticoCIE10',
      placeholder: 'Ingrese el código CIE-10 del diagnóstico',
      required: true,
      onChange: handleChange,
    },
    {
      type: 'text',
      id: 'estimacion',
      label: 'Tasa',
      name: 'estimacion',
      placeholder: 'Ingrese la tasa estandarizada (e.g. 1.5, 1.23)',
      required: true,
      onChange: handleChange,
      value: formData['estimacion'] || '',
    },
  ];

  return (
    <GenerarModal
      showModal={show}
      handleCloseModal={handleClose}
      title={
        <div className="modal-morado">
          <FaHeartPulse className="me-2" />
          Configurar Tasas
        </div>
      }
      formFields={formFields}
      formData={formData}
      handleSubmit={handleSubmit}
      submitButton={
        <Button className="btn-textual btn-morado" type="submit" disabled={loading}>
          {
            loading
              ? <FaSpinner className="me-2"/>
              : <IoSend className="me-2"/>
          }
          Enviar
        </Button>}
      footerText={
        <>
          {error && <p className="text-danger">{error}</p>}
          <p>
            <strong>Importante:</strong> Modificar bajo su propia responsabilidad. Las configuraciones de las <em>tasas</em> predeterminadas son las declaradas por el MINSAL, puede consultarlas&nbsp;
            <span>
                <a href="https://informesdeis.minsal.cl/SASVisualAnalytics/?reportUri=%2Freports%2Freports%2Fbcf6e81f-d7f9-4f69-8703-9a83c3eb5da9&sectionIndex=0&sso_guest=true&reportViewOnly=true&reportContextBar=false&sas-welcome=false" target="_blank" rel="noopener noreferrer">aquí</a>
            </span>.
          </p>
        </>
      }
    />
  );
};

export default EditarCriticidadModal;
