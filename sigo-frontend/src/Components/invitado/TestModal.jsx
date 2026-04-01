import React, { useState } from 'react';
import { Button } from 'react-bootstrap';
import { FaPenAlt } from "react-icons/fa";
import { IoSend } from "react-icons/io5";
import { detectarGES } from '../../services/GesService';
import "../../styles/botones_textuales.css";
import "../../styles/modal.css";
import { opcionesSexo } from '../Filtro';
import GenerarModal from '../GenerarModal';

const TestModal = ({ show, onHide,setTestResult }) => {
  const initialFormData = {
    edad: '',
    sexo: '',
    diagnostico: '',
    codigos: [], // Agrega un nuevo campo para almacenar los códigos
  };

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);

  const diagnosticosOptions = [
    { value: ['C53'], label: 'Cáncer cérvico uterino' },
    { value: ['ABC'], label: 'Cuidados paliativos' },
    { value: ['C50'], label: 'Cáncer de mama' },
    { value: ['C91', 'C92', 'C93', 'C94', 'C95',"C910"], label: 'Leucemia' },
    { value: ['C81', 'C82', 'C83', 'C84', 'C85', 'C86', 'C96', 'C71', 'C72', 'C76', 'C80'], label: 'Linfomas y/o tumores sólidos' },
    { value: ['C62'], label: 'Cáncer de testículo' },
    { value: ['C16'], label: 'Cáncer gástrico' },
    { value: ['C61'], label: 'Cáncer de próstata' },
    { value: ['C18'], label: 'Cáncer al colon' },
    { value: ['C19', 'C20'], label: 'Cáncer al recto' },
    { value: ['C56', 'C796', 'C570'], label: 'Tumor en ovario y/o Trompa de Falopio' },
    { value: ['C67'], label: 'Tumor en vejiga' },
    { value: ['C40', 'C41'], label: 'Óseo' },
    { value: ['C780'], label: 'Cáncer de pulmón' },
    { value: ['C73'], label: 'Cáncer de tiroides' },
    { value: ['C64', 'C65', 'C66'], label: 'Cáncer renal' },
    { value: ['C90'], label: 'Mieloma' },
  ];

  const handleChange = (event) => {
    const { name, value } = event.target;
    
    // Para el campo de diagnóstico
    if (name === 'diagnostico') {
      // Si el valor está vacío, restablece el estado del diagnóstico
      if (value === '') {
        setFormData(prevData => ({
          ...prevData,
          diagnostico: '',
          codigos: []
        }));
        return;
      }

      const selectedOption = diagnosticosOptions.find(option =>
        option.label === value
      );

      if (selectedOption) {
        setFormData(prevData => ({
          ...prevData,
          diagnostico: selectedOption.label,
          codigos: selectedOption.value
        }));
      }
    } else {
      setFormData(prevData => ({ ...prevData, [name]: value }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true); // Iniciar el estado de carga

    try {
      
      const codigosArray = Array.isArray(formData.codigos) ? formData.codigos : [formData.codigos];
      console.log(Array.isArray(codigosArray))
      console.log("pruebas: ", codigosArray)
      const response = await detectarGES(formData.sexo,formData.edad,codigosArray);
      console.log('Respuesta de detectarGES:', response);
      setTestResult(response); // Envía el resultado del test a PublicPage.jsx
    } catch (error) {
      console.error('Error al detectar GES:', error);
      setTestResult("Error en la detección");
    } finally {
      setLoading(false); // Finalizar el estado de carga
      console.log('Datos del formulario:', formData);
      console.log('Códigos:', formData.codigos); // obtienen el listado de los ges
      setFormData(initialFormData);
      onHide();
    }
  };

  const handleClose = () => {
    setFormData(initialFormData);
    onHide();
  };

  const formFields = [
    {
      type: 'text',
      id: 'edad',
      label: 'Edad',
      placeholder: 'Ingrese su edad',
      required: true,
      onChange: handleChange,
    },
    {
      type: 'buttonGroup',
      id: 'sexo',
      label: 'Sexo',
      options: opcionesSexo,
      required: true,
      value: formData.sexo,
      onChange: handleChange,
  },
    {
      type: 'select',
      id: 'diagnostico',
      label: 'Diagnóstico',
      options: diagnosticosOptions.map(option => ({
        value: option.label, // Cambia value para que sea el label
        label: option.label,
      })),
      placeholder: 'Seleccione su diagnóstico o sospecha',
      required: true,
      onChange: handleChange,
    },
  ];

  return (
    <GenerarModal
      showModal={show}
      handleCloseModal={handleClose}
      title={
        <div className="modal-naranjo">
          <FaPenAlt className="me-2" />
          Test GES
        </div>
      }
      formFields={formFields}
      formData={formData}
      handleSubmit={handleSubmit}
      submitButton={<Button className="btn-textual btn-naranjo" type="submit" disabled={loading}><IoSend className="me-2"/>Enviar</Button>}
      footerText={
        <p>
          <strong>Importante:</strong> Este <em>test</em> es solo de referencia y no sustituye un diagnóstico médico profesional. Consulte a un profesional oncólogo para un veredicto adecuado.
        </p>
      }
    />
  );
};

export default TestModal;
