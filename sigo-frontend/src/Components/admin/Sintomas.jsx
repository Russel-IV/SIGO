import React, { useEffect, useState } from "react";
import { AiOutlineEnter } from "react-icons/ai";
import { FaList } from "react-icons/fa6";
import { useAuth } from "../../auth/AuthContext";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import SintomaService from "../../services/SintomaService";
import '../../styles/botones_colores.css';
import '../../styles/botones_textuales.css';
import '../../styles/sintomas.css';
import '../../styles/texto.css';

const PaginaSintomas = () => {
    const { token, role } = useAuth();

    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [sintoma, setSintoma] = useState('');

    const sintomaService = new SintomaService(token);

    const fetchData = async () => {
        try {
            const response = await sintomaService.getAllSintomas();
            if (response.status !== 200) {
                throw new Error('Error al obtener los datos');
            }
            setData(response.data);
        } catch (error) {
            setError(error.message);
            showNotification(NOTIFICATION_MESSAGES.SINTOMA_ERROR, NOTIFICATION_TYPES.ERROR);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const addSintoma = async () => {
        if (!sintoma) return;

        try {
            await sintomaService.postSintoma({ sintoma });
            showNotification(NOTIFICATION_MESSAGES.SINTOMA_ADD_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
            setSintoma('');
            fetchData();
        } catch (error) {
            console.log(error);
            showNotification(NOTIFICATION_MESSAGES.SINTOMA_ADD_ERROR, NOTIFICATION_TYPES.ERROR);
        }
    };

    const deleteSintoma = async (id) => {
        try {
            await sintomaService.deleteSintoma(id);
            showNotification(NOTIFICATION_MESSAGES.SINTOMA_DELETE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
            fetchData();
        } catch (error) {
            console.log(error);
            showNotification(NOTIFICATION_MESSAGES.SINTOMA_DELETE_ERROR, NOTIFICATION_TYPES.ERROR);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            addSintoma();
        }
    };

    if (loading) return <p>Cargando...</p>;
    if (error) return <p>Error: {error}</p>;

    return (
        <div className="container mt-5">
            <h2 className="txt-title" style={{ color: '#3484D9' }}>
                <FaList className="me-2" />Síntomas
            </h2>
            <p style={{ textAlign: 'justify' }}>
                Los síntomas visibles serán identificados automáticamente al momento de registrar una bitácora en el perfil de un paciente. Para ingresar un síntoma, escríbalo en el campo de abajo y presione la tecla <AiOutlineEnter />ENTER.
            </p>

            <div className="row">
                <input
                    type="text"
                    value={sintoma}
                    onChange={(e) => setSintoma(e.target.value)}
                    onKeyDown={handleKeyDown} // Evento para capturar "Enter"
                    placeholder="Ingrese un síntoma"
                    className="form-control"
                />
                <div className="col-md-12 mt-4">
                    <div className="tag-container">
                        {data.map((item) => (
                            <span style={{ fontStyle: "italic" }} key={item.id} className="tag">
                                {item.sintoma}
                                <button
                                    style={{ color: "#FF5E57" }}
                                    className="delete-tag"
                                    onClick={() => deleteSintoma(item.id)}
                                >
                                    &times;
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaginaSintomas;
