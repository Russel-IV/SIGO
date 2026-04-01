import React from 'react';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import { FaChartBar, FaChevronLeft, FaClipboardList, FaSignOutAlt, FaUserCog, FaUsers } from "react-icons/fa";
import { FaBriefcase, FaCalendar, FaChartSimple, FaDatabase, FaFile, FaHeart, FaHouseChimney, FaList, FaPerson } from "react-icons/fa6";
import { Link, matchPath, useLocation, useNavigate } from 'react-router-dom'; // Importa matchPath
import { useAuth } from '../auth/AuthContext'; // Importa el contexto
import logo from '../logo_white.svg';
import '../styles/navbar.css';

const navbarColors = {
  '/fichas': 'navbar-verde',
  '/comites': 'navbar-naranjo',
  '/solicitudes': 'navbar-rojo',
  '/calendar': 'navbar-morado',
  '/criticos': 'navbar-morado',
  '/graficas': 'navbar-morado',
  '/': 'navbar-rojo',
  '/profile': 'navbar-verde',
  '/tickets/:rut/:id': 'navbar-naranjo',
  '/solicitud/:rut/:id': 'navbar-rojo',
  '/administracion': 'navbar-negro',
  '/subsistemas': 'navbar-negro',
  '/sintomas': 'navbar-negro',
  '/public': 'navbar-rojo',
};

function AppNavbar() {
  const { role, logout } = useAuth(); // Usa el hook del contexto

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout(); // Llama a la función de logout
    navigate('/login'); // Redirige al usuario a la página de login
  };

  const handleGoBack = () => {
    navigate(-1); // Navega a la página anterior
  };

  const currentPath = location.pathname;
  const isTicketsRoute = matchPath("/tickets/:rut/:id", currentPath);
  const isSolicitudRoute = matchPath("/solicitud/:rut/:id", currentPath); // Nuevo match para la ruta de solicitudes

  const navbarClass = isTicketsRoute
    ? 'navbar-naranjo'
    : isSolicitudRoute // Si coincide con la ruta solicitud
      ? 'navbar-rojo'
      : navbarColors[currentPath] || 'navbar-rojo'; // Usa 'bg-primary' por defecto

  return (
    <Navbar expand="lg" className={`nav-fix ${navbarClass}`} data-bs-theme="dark" >
      <Container>
        {/* Botón de volver */}
        <Nav.Link onClick={handleGoBack} className="ms-3">
          <FaChevronLeft style={{ color: "#FFFFFF" }} size={32} className="me-5" />
        </Nav.Link>
        <Navbar.Brand as={Link} to="/">
          <img
            src={logo} // Referencia a tu logo SVG
            alt="Logo"
            width="100" // Ancho del logo (ajústalo según sea necesario)
            height="60" // Alto del logo (ajústalo según sea necesario)
            className="d-inline-block align-top"
          />

          <span className="ms-2 fst-italic" style={{ fontSize: '0.9em', position: 'relative', top: '14px' }}>
            {role}
          </span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            {(role === 'MEDICO' || role === 'ADMIN' || role === 'GESTOR') && (
            <Nav.Link as={Link} to="/" className="ms-3">
              <FaHouseChimney className="me-2" />Inicio
            </Nav.Link>
            )}
            {(role === 'MEDICO' &&  (
            <Nav.Link as={Link} to="calendar" className="ms-3">
              <FaCalendar className="me-2" />Calendario
            </Nav.Link>
            ))}
            {/* Otras opciones del menú */}
            {(role === 'ADMIN' || role === 'GESTOR') &&  (
              <NavDropdown
                className="ms-3"
                title={
                  <>
                    <FaBriefcase className="me-2" />Administración
                  </>
                }
                id="basic-nav-dropdown"
              >
                <NavDropdown.Item className='fw-bold nav-dropdown-item' as={Link} to="administracion">
                  <FaUserCog className="me-2" />Permisos de Usuarios
                </NavDropdown.Item>
                <NavDropdown.Item className='fw-bold nav-dropdown-item' as={Link} to="sintomas">
                  <FaList className="me-2" />Síntomas
                </NavDropdown.Item>
                <NavDropdown.Item className='fw-bold nav-dropdown-item' as={Link} to="subsistemas">
                  <FaDatabase className="me-2" />Subsistemas
                </NavDropdown.Item>
              </NavDropdown>
            )}

            {(role === 'ADMIN' || role === 'GESTOR') &&  (
            <NavDropdown
              className="ms-3"
              title={
                <>
                  <FaChartSimple className="me-2" />Estadísticas
                </>
              }
              id="basic-nav-dropdown"
            >
              <NavDropdown.Item className='fw-bold nav-dropdown-item' as={Link} to="graficas">
                <FaChartBar className="me-2" />Gráficas de Incidencias
              </NavDropdown.Item>
              <NavDropdown.Item className='fw-bold nav-dropdown-item' as={Link} to="criticos">
                <FaUsers className="me-2" />Pacientes Críticos
              </NavDropdown.Item>
            </NavDropdown>
            )}

            {(role === 'MEDICO' || role === 'ADMIN' || role === 'GESTOR') && (
            <NavDropdown
              className="ms-3"
              title={
                <>
                  <FaClipboardList className="me-2" />Gestión Oncológica
                </>
              }
              id="basic-nav-dropdown"
            >
              <NavDropdown.Item className='fw-bold nav-dropdown-item' as={Link} to="fichas">
                <FaPerson className="me-2" />Fichas Oncológicas
              </NavDropdown.Item>
              <NavDropdown.Item className='fw-bold nav-dropdown-item' as={Link} to="comites">
                <FaFile className="me-2" />Comités Oncológicos
              </NavDropdown.Item>
              <NavDropdown.Item className='fw-bold nav-dropdown-item' as={Link} to="solicitudes">
                <FaHeart className="me-2" />Solicitudes
              </NavDropdown.Item>
            </NavDropdown>
            )}
            {/* Sección Administración: Solo visible para ADMIN */}

            {(role === 'MEDICO' || role === 'ADMIN' || role === 'GESTOR') && (
            <Nav.Link onClick={handleLogout} className="ms-3">
              <FaSignOutAlt className="me-2" />Cerrar Sesión
            </Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default AppNavbar;
