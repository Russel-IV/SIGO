import React from 'react';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';

const FormInputFields = ({ formFields, handleInputChange }) => {
    const agruparCampos = () => {
        const camposAgrupados = [];
        let campoPar = null;

        formFields.forEach((field) => {
            if (field.par) {
                if (campoPar) {
                    camposAgrupados.push([campoPar, field]);
                    campoPar = null;
                } else {
                    campoPar = field;
                }
            } else {
                camposAgrupados.push([field]);
            }
        });

        if (campoPar) {
            camposAgrupados.push([campoPar]);
        }

        return camposAgrupados;
    };

    const camposAgrupados = agruparCampos();

    return (
        <>
            {camposAgrupados.map((grupo, index) => (
                <div className="form-group row" key={index}>
                    {grupo.map((field, idx) => {
                        const { id, value, label, labelColor, type, tooltip, side = "right" } = field;

                        const handleChange = (e) => {
                            handleInputChange(id, e.target.value);
                        };

                        const inputElement = type === 'textarea' ? (
                            <textarea
                                id={id}
                                className="form-control"
                                rows="4"
                                value={value}
                                onChange={handleChange}
                            />
                        ) : (
                            <input
                                type={type}
                                id={id}
                                className="form-control form-control-sm d-flex align-items-center justify-content-center"
                                style={{ textAlign: "center", fontWeight: "bold" }}
                                value={value}
                                onChange={handleChange}
                            />
                        );

                        return (
                            <div className={`col-md-${field.par ? '6' : '12'}`} key={id}>
                                {tooltip ? (
                                    <div>
                                        {label && <label htmlFor={id} className={`txt-` + labelColor}>{label}</label>}
                                        <OverlayTrigger
                                            placement={side}
                                            overlay={<Tooltip id={`tooltip-${id}`}>{tooltip}</Tooltip>}
                                        >
                                            {inputElement}
                                        </OverlayTrigger>
                                    </div>
                                ) : (
                                    <div>
                                        {label && <label htmlFor={id} className={`txt-` + labelColor}>{label}</label>}
                                        {inputElement}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ))}
        </>
    );
};

const InputForm = ({ formFields, onFormSubmit, handleInputChange }) => {
    return (
        <form onSubmit={onFormSubmit}>
            <FormInputFields formFields={formFields} handleInputChange={handleInputChange} />
            <button type="submit" className="btn btn-primary">Guardar</button>
        </form>
    );
};

export default InputForm;
