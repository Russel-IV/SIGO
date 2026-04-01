import React, { useState } from "react";
import { Button } from 'react-bootstrap';
import { FaSignInAlt, FaSpinner } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import logo from '../logo_white.svg';
import AuthService from "../services/AuthService";
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../services/NotificationService';
import '../styles/botones_colores.css';
import '../styles/botones_textuales.css';
import '../styles/login.css';

function LoginPage() {
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); // Estado para manejar la carga
  const navigate = useNavigate();
  const { saveUserData, logout } = useAuth();

  

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); // Inicia el estado de carga

    try {
      const userData = await AuthService.login(userName, password);
      if (userData.token != null) {
        saveUserData(userData);
        navigate('/');
      } else {
        showNotification(NOTIFICATION_MESSAGES.LOGIN_AUTH_ERROR, NOTIFICATION_TYPES.WARN);
      }
    } catch (error) {
      showNotification(NOTIFICATION_MESSAGES.LOGIN_ERROR, NOTIFICATION_TYPES.ERROR);
    } finally {
      setLoading(false);
    }
  };



  // Función para redirigir a la ruta del test GES
  const goToTestGES = () => {
    logout(); // Llama a la función de logout
    navigate('/public');  // Cambia '/ruta-test-ges' por la ruta deseada
  };

  return (
    <div className="gradient-background">
      <div>
        <h2 className="bienvenido">Bienvenido a</h2>
        <img
          src={logo}
          alt="Logo"
          width="300"
          className="d-inline-block align-top mt-1 mb-4"
        />
        <div>
          <form className="user" onSubmit={handleSubmit}>
            <div className="form-group">
              <input
                type="text"
                className="form-control form-control-user"
                placeholder="Ingrese su nombre de usuario"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
                style={{ margin: "0 auto", width: "300px" }}
              />
            </div>
            <div className="form-group">
              <input
                type="password"
                className="form-control form-control-user"
                placeholder="Ingrese su contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ margin: "0 auto", width: "300px" }}
              />
            </div>
            <Button
              type="submit"
              className="btn-textual btn-sist-blanco"
              disabled={loading}
            >
              {
                loading
                ? <FaSpinner className="me-2"/>
                : <FaSignInAlt className="me-2"/>
              }
              Iniciar Sesión
            </Button>
          </form>
          <p className="mt-3">
            <span
              className="link-ges"
              onClick={goToTestGES}
              style={{
                cursor: 'pointer',
                color: '#fff',
                fontWeight: 'normal',
                fontStyle: 'italic'
              }}
              onMouseEnter={(e) => {
                e.target.style.textDecoration = 'underline';
                // e.target.style.fontWeight = 'bold';
              }}
              onMouseLeave={(e) => {
                e.target.style.textDecoration = '';
                // e.target.style.fontWeight = 'normal';
              }}
            >
              Realiza un Test GES como invitado
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
