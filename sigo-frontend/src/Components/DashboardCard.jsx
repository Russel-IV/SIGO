import { Card, CardContent, Grid } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const DashboardCard = ({ title, content, icon: Icon, iconColor, hoverColor, redirectPath, children, onClick }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        if (onClick) {
            onClick(); // Llama a la función proporcionada si existe
        } else if (redirectPath) {
            navigate(redirectPath); // Navega si no hay función onClick
        }
    };

    const getCardClass = (title) => {
        switch (title) {
            case 'Pacientes':
                return 'card-shape card-verde';
            case 'Calendario':
                return 'card-shape card-morado';
            case 'Comités':
                return 'card-shape card-naranjo';
            case 'Ruta Oncológica':
                return 'card-shape card-morado';
            case 'Solicitudes':
                return 'card-shape card-rojo';
            case 'Estadísticas':
                return 'card-shape card-morado';
            case 'Cuentas':
                return 'card-shape card-azul';
            case 'Evento':
                return 'card-shape card-azul';
            case 'Sobre GES':
                return 'card-shape card-verde';
            case 'Test GES':
                return 'card-shape card-naranjo';
            case 'Resultados':
                return 'card-shape card-rojo';
            default:
                return 'card-shape';
        }
    };

    return (
        <Grid item xs={12} sm={6} md={4}>
            <Card
                className={getCardClass(title)}
                onClick={handleClick}
                sx={{
                    cursor: 'pointer',
                    '&:hover': {
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
                        backgroundColor: hoverColor,
                    },
                }}
            >
                <CardContent>
                    <div className="mb-4 card-title">{title}</div>
                    <div className="card-body">{content}</div>
                    <div>{children}</div>
                </CardContent>
            </Card>
        </Grid>
    );
};

export default DashboardCard;
