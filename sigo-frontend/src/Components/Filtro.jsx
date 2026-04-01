import React from 'react';
import { Button } from 'react-bootstrap';
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { FaBroom, FaCheckCircle, FaFemale, FaMale, FaMinusCircle, FaRegCircle } from 'react-icons/fa';
import { FaHourglassHalf, FaTriangleExclamation } from "react-icons/fa6";
import { TbHexagonLetterDFilled, TbHexagonLetterG, TbHexagonLetterGFilled, TbHexagonLetterS, TbHexagonLetterT, TbHexagonLetterTFilled } from "react-icons/tb";
import Select from 'react-select';
import UserService from '../services/UserService';
import '../styles/botones_colores.css';
import '../styles/botones_flotantes.css';
import '../styles/botones_textuales.css';
import '../styles/filtro.css';

const Filtro = ({ campos, onBuscar, onReset }) => {
    const handleSelectChange = (selectedOption, id) => {
        const { onChange } = campos.find(campo => campo.id === id);
        onChange(selectedOption ? selectedOption.value : '');
    };

    const handleButtonClick = (value, id) => {
        const { onChange, value: selectedValues } = campos.find(campo => campo.id === id);
        const newValues = selectedValues.includes(value)
            ? selectedValues.filter(val => val !== value)
            : [...selectedValues, value];
        onChange(newValues, id); // Asegúrate de pasar el id aquí
    };

    const agruparCampos = () => {
        const camposAgrupados = [];
        let campoPar = null;

        campos.forEach((campo) => {
            if (campo.par) {
                if (campoPar) {
                    camposAgrupados.push([campoPar, campo]);
                    campoPar = null;
                } else {
                    campoPar = campo;
                }
            } else {
                camposAgrupados.push([campo]);
            }
        });

        if (campoPar) {
            camposAgrupados.push([campoPar]);
        }

        return camposAgrupados;
    };

    const camposAgrupados = agruparCampos();

    return (
        <div className="sticky-top" style={{ top: '140px' }}>
            <form onSubmit={onBuscar}>
                {camposAgrupados.map((grupo, index) => (
                    <div className="form-group row" key={index}>
                        {grupo.map((campo, idx) => (
                            <div className={`col-md-${campo.par ? '6' : '12'}`} key={idx}>
                                <label htmlFor={campo.id}>{campo.label}</label>
                                {campo.type === 'select' ? (
                                    <Select
                                        inputId={campo.id}
                                        options={campo.options.sort((a, b) => a.label.localeCompare(b.label))}
                                        styles={Styles}
                                        placeholder={campo.placeholder}
                                        isClearable
                                        className="form-control p-0"
                                        onChange={(selectedOption) => handleSelectChange(selectedOption, campo.id)}
                                        value={campo.value ? { value: campo.value, label: campo.value } : null}
                                    />
                                ) : campo.type === 'buttonGroup' ? (
                                    <div className="d-flex flex-wrap">
                                        {campo.options.map((option, idx) => (
                                            <Button
                                                key={idx}
                                                id={campo.id}
                                                className={`flex-fill mb-2 ms-1 me-1 button-group-button ${campo.value.includes(option.value) ? 'selected selected-content' : 'deselected'}`}
                                                onClick={() => handleButtonClick(option.value, campo.id)}
                                            >
                                                {option.label}
                                            </Button>
                                        ))}
                                    </div>
                                ) : (
                                    <input
                                        type={campo.type}
                                        className="form-control"
                                        id={campo.id}
                                        value={campo.value}
                                        onChange={campo.onChange}
                                        placeholder={campo.placeholder}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </form>
            <div className="contenedor-flotantes-izq">
                <OverlayTrigger
                    placement="right"
                    trigger={["hover", "focus"]}
                    overlay={<Tooltip id="tooltip-create">Limpiar filtros</Tooltip>}
                >
                    <Button
                        className="btn-central btn-azul"
                        onClick={onReset}
                    >
                        <FaBroom size={32} />
                    </Button>
                </OverlayTrigger>
            </div>
        </div>
    );
};

export default Filtro;

// --- Constantes ---
export const opcionesUnidad = [
    { value: 'Hematología', label: 'Hematología' },
    { value: 'Cirugía general', label: 'Cirugía general' },
    { value: 'Hematología-RT', label: 'Hematología-RT' },
    { value: 'Urología', label: 'Urología' },
    { value: 'Digestivo alto', label: 'Digestivo alto' },
    { value: 'Digestivo bajo', label: 'Digestivo bajo' },
    { value: 'Cx torax', label: 'Cx torax' },
    { value: 'Cabeza, cuello y mamas', label: 'Cabeza, cuello y mamas' },
    { value: 'Ginecológico', label: 'Ginecológico' },
    { value: 'Otorrinolaringología', label: 'Otorrinolaringología' },
    { value: 'Traumatología', label: 'Traumatología' },
    { value: 'Oncopediatría', label: 'Oncopediatría' },
    { value: 'Oncología médica', label: 'Oncología médica' },
    { value: 'Tiroides', label: 'Tiroides' },
    { value: 'Neuro-onco', label: 'Neuro-onco' },
    { value: 'Onco-columna', label: 'Onco-columna' },
    { value: 'Oftalmología', label: 'Oftalmología' },
];

export const opcionesEcog = [
    { value: 0, label: 'ECOG 0' },
    { value: 1, label: 'ECOG 1' },
    { value: 2, label: 'ECOG 2' },
    { value: 3, label: 'ECOG 3' },
    { value: 4, label: 'ECOG 4' },
    { value: 5, label: 'ECOG 5' },
];

export const opcionesTiposSolicitud = [
    { value: 'PAP', label: 'PAP' },
    { value: 'Mamografía', label: 'Mamografía' },
    { value: 'Colonoscopía', label: 'Colonoscopía' },
    { value: 'Marcadores tumorales en sangre', label: 'Marcadores tumorales en sangre' },
    { value: 'Exámenes de laboratorio generales', label: 'Exámenes de laboratorio generales' },
    { value: 'TAC de cabeza y cuello', label: 'TAC de cabeza y cuello' },
    { value: 'TAC de abdomen y pelvis', label: 'TAC de abdomen y pelvis' },
    { value: 'TAC TAP', label: 'TAC TAP' },
    { value: 'TAC de cerebro', label: 'TAC de cerebro' },
    { value: 'PET-CT', label: 'PET-CT' },
    { value: 'RMN', label: 'RMN' },
    { value: 'Rx de tórax', label: 'Rx de tórax' },
    { value: 'Cintigrama óseo', label: 'Cintigrama óseo' },
    { value: 'Ecografías', label: 'Ecografías' },
    { value: 'Endosonografía', label: 'Endosonografía' },
    { value: 'Biopsia', label: 'Biopsia' },
    { value: 'Inmunohistoquímica', label: 'Inmunohistoquímica' },
    { value: 'Fibroncoscopía', label: 'Fibroncoscopía' },
    { value: 'Estudio citogenético', label: 'Estudio citogenético' },
    { value: 'Biomarcadores tumorales', label: 'Biomarcadores tumorales' },
    { value: 'DLCO', label: 'DLCO' },
    { value: 'Citometría de flujo', label: 'Citometría de flujo' },
    { value: 'Espirometría', label: 'Espirometría' },
    { value: 'EDA', label: 'EDA' },
    { value: 'Ecocardiograma', label: 'Ecocardiograma' },
    { value: 'Electrocardiograma', label: 'Electrocardiograma' },
    { value: 'Fondo de ojo', label: 'Fondo de ojo' },
    { value: 'Etapificación', label: 'Etapificación' },
    { value: 'Cirugía', label: 'Cirugía' },
    { value: 'Radioterapia', label: 'Radioterapia' },
    { value: 'Quimioterapia', label: 'Quimioterapia' },
    { value: 'Hormonoterapia', label: 'Hormonoterapia' },
    { value: 'Radioyodo', label: 'Radioyodo' },
    { value: 'TACE', label: 'TACE' },
    { value: 'TRH', label: 'TRH' },
    { value: 'Transplante de MO', label: 'Transplante de MO' },
    { value: 'Drogas de alto costo', label: 'Drogas de alto costo' },
    { value: 'Derivación - FALP', label: 'Derivación - FALP' },
    { value: 'Cuidados paliativos', label: 'Cuidados paliativos' },
    { value: 'Control', label: 'Control' }
];

export const opcionesEstadosComites = [
    { value: 0, label: <div><FaRegCircle className="me-2 icon-color-verde" />Incompleto</div> },
    { value: 1, label: <div><FaCheckCircle className="me-2 icon-color-verde" />Completado</div> },
]

export const opcionesSolicitudesComites = [
    { value: 0, label: <div><FaTriangleExclamation className="me-2 icon-color-rojo" />Pendiente</div> },
    { value: 1, label: <div><FaHourglassHalf className="me-2 icon-color-naranjo" />En proceso</div> },
    { value: 2, label: <div><FaCheckCircle className="me-2 icon-color-verde" />Completada</div> },
    { value: 3, label: <div><FaMinusCircle className="me-2 icon-color-negro" />Rechazada</div> },
]

export const opcionesEtapaRuta = [
    { value: 0, label: "Tamizaje" },
    { value: 1, label: "Diagnóstico" },
    { value: 2, label: "Tratamiento" },
    { value: 3, label: "Seguimiento" },
]

export const opcionesEtapaRuta2 = [
    { value: 0, label: <div><TbHexagonLetterT className='me-2 icon-color-morado'/>Tamizaje</div> },
    { value: 1, label: <div><TbHexagonLetterDFilled className='me-2 icon-color-morado'/>Diagnóstico</div> },
    { value: 2, label: <div><TbHexagonLetterTFilled className='me-2 icon-color-morado'/>Tratamiento</div> },
    { value: 3, label: <div><TbHexagonLetterS className='me-2 icon-color-morado'/>Seguimiento</div> },
]

export const opcionesSexo = [
    { value: 0, label: <div><FaMale className="me-2" />Masculino</div> },
    { value: 1, label: <div><FaFemale className="me-2" />Femenino</div> },
];

export const opcionesGes = [
    { value: 0, label: <div><TbHexagonLetterG className="me-2 icon-color-rojo" />No</div> },
    { value: 1, label: <div><TbHexagonLetterGFilled className="me-2 icon-color-rojo" />Sí</div> },
]

export const opcionesGes2 = [
    { value: 'Cáncer cérvico uterino', label: 'Cáncer cérvico uterino' },
    { value: 'Alivio del dolor y cuidados paliativos por cáncer avanzado', label: 'Alivio del dolor y cuidados paliativos por cáncer avanzado' },
    { value: 'Cáncer de mama', label: 'Cáncer de mama' },
    { value: 'Cáncer en personas menores de 15 años - Leucemias', label: 'Cáncer en personas menores de 15 años - Leucemias' },
    { value: 'Cáncer en personas menores de 15 años - Linfomas y/o tumores sólidos', label: 'Cáncer en personas menores de 15 años - Linfomas y/o tumores sólidos' },
    { value: 'Cáncer de testículo en personas de 15 años y más', label: 'Cáncer de testículo en personas de 15 años y más' },
    { value: 'Linfomas en personas de 15 años y más', label: 'Linfomas en personas de 15 años y más' },
    { value: 'Cáncer gástrico', label: 'Cáncer gástrico' },
    { value: 'Cáncer de próstata en personas de 15 años y más', label: 'Cáncer de próstata en personas de 15 años y más' },
    { value: 'Leucemia en personas de 15 años y más - Aguda', label: 'Leucemia en personas de 15 años y más - Aguda' },
    { value: 'Leucemia en personas de 15 años y más - Crónica', label: 'Leucemia en personas de 15 años y más - Crónica' },
    { value: 'Cáncer colorectal en personas de 15 años y más', label: 'Cáncer colorectal en personas de 15 años y más' },
    { value: 'Cáncer de ovario epitelial', label: 'Cáncer de ovario epitelial' },
    { value: 'Cáncer vesical en personas de 15 años y más', label: 'Cáncer vesical en personas de 15 años y más' },
    { value: 'Osteosarcoma en personas de 15 años y más', label: 'Osteosarcoma en personas de 15 años y más' },
    { value: 'Cáncer de pulmón en personas de 15 años y más', label: 'Cáncer de pulmón en personas de 15 años y más' },
    { value: 'Cáncer de tiroides en personas de 15 años y más', label: 'Cáncer de tiroides en personas de 15 años y más' },
    { value: 'Cáncer renal en personas de 15 años y más', label: 'Cáncer renal en personas de 15 años y más' },
    { value: 'Mieloma múltiple en personas de 15 años y más', label: 'Mieloma múltiple en personas de 15 años y más' },
]

export const Styles = {
    control: (base) => ({
        ...base,
        borderColor: '#ced4da',
        boxShadow: 'none',
        '&:hover': { borderColor: '#80bdff' },
    }),
    menu: (base) => ({
        ...base,
        zIndex: 100,
    }),
};

// Si necesitas usar medicosOpciones en otro lugar, puedes pasarlo como prop o estado
export const getMedicosOpciones = async (token) => {
    const userService = new UserService(token);
    try {
        const response = await userService.getMedicos();
        return response.data.map(medico => ({
            value: `${medico.nombres} ${medico.apellidos}`,
            label: `${medico.nombres} ${medico.apellidos}`,
            rut: medico.rut,
        }));
    } catch (error) {
        console.error('Error fetching medicos:', error);
        return [];
    }
};