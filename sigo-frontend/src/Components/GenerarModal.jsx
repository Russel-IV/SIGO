import React, { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { FaXmark } from "react-icons/fa6";
import Select from 'react-select';
import '../styles/botones_textuales.css';
import '../styles/filtro.css';
import '../styles/modal.css';
import '../styles/texto.css';
import { Styles } from './Filtro';

export const useModal = (modalFields) => {
    const [modals, setModals] = useState(modalFields);

    const toggleModal = (modalName, isOpen) => {
        setModals((prevState) => ({ ...prevState, [modalName]: isOpen }));
    };

    return { modals, toggleModal };
};

const FormFields = ({ formFields, formData }) => {
    return formFields.map((field) => {
        const { type, id, label, options, placeholder, required, onChange, readOnly, onClick, buttonText, component, value } = field;
        
        const readOnlyStyle = readOnly ? { color: "#777" } : {}; // Estilos para solo lectura

        switch (type) {
            case 'separator':
                return <hr key={id || Math.random()} className="my-3 border-0" />;
                
            case 'text':
            case 'password':
            case 'email':
            case 'date':
            case 'tel':
            case 'datetime-local':
                return (
                    <div key={id} className="form-group">
                        <label htmlFor={id}>{label}</label>
                        <input
                            type={type}
                            id={id}
                            name={id}
                            className="form-control"
                            placeholder={placeholder}
                            value={type === 'date' && formData[id] ? isValidDateFormat(formData[id]) : formData[id]}
                            onChange={onChange}
                            required={required}
                            readOnly={readOnly}
                            style={readOnlyStyle}  // Aplicamos el estilo de solo lectura
                        />
                    </div>
                );
            case 'textarea':
                return (
                    <div key={id} className="form-group">
                        <label htmlFor={id}>{label}</label>
                        <textarea
                            id={id}
                            name={id}
                            className="form-control"
                            placeholder={placeholder}
                            value={formData[id]}
                            onChange={onChange}
                            required={required}
                            rows={4}
                            readOnly={readOnly}
                            style={readOnlyStyle}  // Aplicamos el estilo de solo lectura
                        />
                    </div>
                );
            case 'select':
                return (
                    <div key={id} className="form-group">
                        <label htmlFor={id}>{label}</label>
                        <Select
                            id={id}
                            name={id}
                            options={options.sort((a, b) => a.label.localeCompare(b.label))}
                            placeholder={placeholder}
                            isClearable
                            value={options.find(option => option.value === formData[id]) || null}
                            onChange={selected => onChange({ target: { name: id, value: selected?.value, rut: selected?.rut} })}
                            required={required}
                            styles={Styles}
                            className="form-control p-0"
                        />
                    </div>
                );
            case 'button':
                return (
                    <div key={id} className="form-group">
                        <button
                            id={id}
                            name={id}
                            type="button"
                            className="btn btn-primary"
                            onClick={onClick}
                        >
                            {buttonText || 'Submit'}
                        </button>
                    </div>
                );
            case 'buttonGroup':
                return (
                    <div key={id} className="form-group">
                        <label>{label}</label>
                        <div className="d-flex flex-wrap">
                            {options.map((option, idx) => (
                                <Button
                                    key={idx}
                                    id={id}
                                    className={`flex-fill mb-2 ms-1 me-1 button-group-button ${value === option.value ? 'selected selected-content' : 'deselected'}`}
                                    onClick={() => onChange({ target: { name: id, value: option.value } })}
                                >
                                    {option.label}
                                </Button>
                            ))}
                        </div>
                    </div>
                );
            case 'number':
                return (
                    <div key={id} className="form-group">
                        <label htmlFor={id}>{label}</label>
                        <input
                            type={type}
                            id={id}
                            name={id}
                            className="form-control"
                            placeholder={placeholder}
                            value={formData[id] || ''}  // Maneja el valor aquí
                            onChange={onChange}
                            required={required}
                            readOnly={readOnly}
                            style={readOnlyStyle}
                            step="0.01"  // Permitir números decimales
                        />
                    </div>
                );
            case 'custom':
                return (
                    <div key={id} className="form-group">
                        {label && <label htmlFor={id}>{label}</label>}
                        {component}
                    </div>
                );
            default:
                return null;
        }
    });
};

const GenerarModal = ({
    showModal,
    handleCloseModal,
    title,
    submitButton,
    formFields = [],
    formData = {},
    bodyText,
    handleSubmit,
    calendar,
    footerText,
}) => {
    return (
        <div className="container mt-5">
            <Modal className="modal" show={showModal} onHide={handleCloseModal} size={calendar ? "lg" : undefined}>
                <form onSubmit={handleSubmit}>
                    <Modal.Header>
                        <Modal.Title>{title}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        {bodyText && <p>{bodyText}</p>}
                        <FormFields formFields={formFields} formData={formData} />
                    </Modal.Body>
                    <Modal.Footer>
                        <p style={{ fontSize: '0.9em', color: '#6c757d' }}>{footerText}</p>
                        {submitButton}
                        <Button className='btn-textual btn-sist-rojo' onClick={handleCloseModal}>
                            <FaXmark className="me-2" />Cancelar
                        </Button>
                    </Modal.Footer>
                </form>
            </Modal>
        </div>
    );
};

const isValidDateFormat = (dateString) => {
    // Verifica el formato 'yyyy-mm-dd'
    const yyyyMmDdPattern = /^\d{4}-\d{2}-\d{2}$/;
    if (yyyyMmDdPattern.test(dateString)) {
        return dateString; // Devuelve la fecha sin cambios si es 'yyyy-mm-dd'
    }

    // Verifica el formato 'dd/mm/yyyy'
    const ddMmYyyyPattern = /^\d{2}\/\d{2}\/\d{4}$/;
    if (ddMmYyyyPattern.test(dateString)) {
        const [day, month, year] = dateString.split('/');
        return `${year}-${month}-${day}`; // Convierte a 'yyyy-mm-dd'
    }

    return dateString; // Devuelve la fecha sin cambios si no es válida
};

export default GenerarModal;
