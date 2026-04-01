import React from 'react';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';

const FormFields = ({ formFields }) => {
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

                        const inputElement = type === 'textarea' ? (
                            <textarea
                                id={id}
                                className="form-control"
                                rows="4"
                                value={typeof value === 'string' ? value : ''}
                                readOnly
                            />
                        ) : (
                            <input
                                type="text"
                                id={id}
                                className="form-control form-control-sm d-flex align-items-center justify-content-center"
                                style={{ textAlign: "center", fontWeight: "bold" }}
                                value={value || ''}
                                readOnly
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
                                            {type === 'text' && typeof value !== 'string' ? (
                                                // Renderizar directamente el valor como un JSX si no es una cadena
                                                <div className="form-control form-control-sm d-flex align-items-center justify-content-center" style={{ textAlign: "center", fontWeight: "bold" }}>
                                                    {value}
                                                </div>
                                            ) : (
                                                inputElement
                                            )}
                                            </OverlayTrigger>
                                        </div>
                                ) : (
                                    <div>
                                        {label && <label htmlFor={id} className={`txt-` + labelColor}>{label}</label>}
                                        {type === 'text' && typeof value !== 'string' ? (
                                            // Renderizar directamente el valor como un JSX si no es una cadena
                                            <div className="form-control form-control-sm d-flex align-items-center justify-content-center" style={{ textAlign: "center", fontWeight: "bold" }}>
                                                {value}
                                            </div>
                                        ) : (
                                            inputElement
                                        )}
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

const Display = ({ formFields }) => {
    return (
        <form>
            <FormFields formFields={formFields} />
        </form>
    );
};

export default Display;
