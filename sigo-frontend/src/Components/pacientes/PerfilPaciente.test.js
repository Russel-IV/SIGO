
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthContext } from '../../auth/AuthContext';



// Crear una clase mock para SolicitudService
class MockSolicitudService {
  constructor(token) {
    this.token = token;
  }

  getSolicitudesByRut = jest.fn().mockResolvedValue({
    data: [
      { id: 1, nombre: 'Solicitud 1', estado: 'Pendiente' },
      { id: 2, nombre: 'Solicitud 2', estado: 'Aprobada' },
    ],
  });

  // Mockear otros métodos si son utilizados en el componente
  saveSolicitud = jest.fn();
  getAllSolicitudes = jest.fn().mockResolvedValue({ data: [] });
  getSolicitudById = jest.fn().mockResolvedValue({ data: {} });
  updateSolicitud = jest.fn().mockResolvedValue({ data: {} });
  deleteSolicitud = jest.fn().mockResolvedValue({});
}



// Mockear SolicitudService como exportación por defecto
/*
jest.mock('../../services/SolicitudService', () => {
    return {
      __esModule: true, // Indica que es un módulo ES
      default: jest.fn().mockImplementation((token) => new MockSolicitudService(token)),
    };
  });
  */


// Mock de FileService
jest.mock('../../services/FileService', () => {
    return {
      __esModule: true,
      default: jest.fn().mockImplementation(() => ({
        getFilesByRut: jest.fn().mockResolvedValue({ data: [] }),
        // Mockear otros métodos si son necesarios
      })),
    };
  });
  
  // Mock de TicketService
  jest.mock('../../services/TicketService', () => {
    return {
      __esModule: true,
      default: jest.fn().mockImplementation(() => ({
        getTicketsByRut: jest.fn().mockResolvedValue({ data: [] }),
        // Mockear otros métodos si son necesarios
      })),
    };
  });
  
  // Mock de PacienteService
  jest.mock('../../services/PacienteService', () => {
    return {
      __esModule: true,
      default: jest.fn().mockImplementation(() => ({
        getPacienteByRut: jest.fn().mockResolvedValue({
          data: {
            rut: '12345678-9',
            nombres: 'Juan',
            apellidos: 'Pérez',
            estado: 0,
            fechaNacimiento: '1990-01-01',
            telefono: '123456789',
            diagnosticos: ['A00', 'B00'],
            historia: ['Historia 1', 'Historia 2'],
          },
        }),
      })),
    };
  });
  
  // Mock de BitacoraService
  jest.mock('../../services/BitacoraService', () => {
    return {
      __esModule: true,
      default: jest.fn().mockImplementation(() => ({
        getBitacorasByRut: jest.fn().mockResolvedValue({ data: [] }),
        deleteBitacoraById: jest.fn().mockResolvedValue({}),
        // Mockear otros métodos si son necesarios
      })),
    };
  });

  

// Mock de react-router-dom hooks
jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => jest.fn(),
    useLocation: () => ({
      state: {
        user: {
          rut: '12345678-9',
          nombres: 'Juan',
          apellidos: 'Pérez',
          estado: 0,
          fechaNacimiento: '1990-01-01',
          telefono: '123456789',
          diagnosticos: ['A00', 'B00'],
          historia: ['Historia 1', 'Historia 2'],
        },
        successMessage: null,
      },
    }),
  }));
  
  // Mock de react-toastify
  jest.mock('react-toastify', () => ({
    toast: {
      success: jest.fn(),
      error: jest.fn(),
    },
    ToastContainer: () => <div />,
  }));
  
  

// Importar el componente después de configurar los mocks
import PerfilPaciente from './PerfilPaciente';

describe('PerfilPaciente Component', () => {
  // Definir un mockAuth completo
  const mockAuth = {
    role: 'user', // Ajusta según tus necesidades
    token: 'mock-token',
    saveUserData: jest.fn(),
    logout: jest.fn(),
  };

  beforeEach(() => {
    // Limpia todos los mocks antes de cada test
    jest.clearAllMocks();
  });

  test('debe renderizar el componente sin errores', async () => {
    render(
      <AuthContext.Provider value={mockAuth}>
        <BrowserRouter>
          <PerfilPaciente />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Verificar que el mock de SolicitudService está siendo instanciado con el token correcto
    const SolicitudServiceMock = require('../../services/SolicitudService').default;
    expect(SolicitudServiceMock).toHaveBeenCalledWith('mock-token');

    // Verificar que el método getSolicitudesByRut haya sido llamado con el rut correcto
    const solicitudServiceInstance = SolicitudServiceMock.mock.instances[0];
    expect(solicitudServiceInstance.getSolicitudesByRut).toHaveBeenCalledWith('12345678-9');

    // Verifica que el título del paciente esté en el documento
    const titleElement = await waitFor(() =>
      screen.getByText(/Juan Pérez/i)
    );
    expect(titleElement).toBeInTheDocument();

    // Verifica que algunos campos de datos demográficos estén presentes
    expect(screen.getByText(/12345678-9/i)).toBeInTheDocument();
    expect(screen.getByText(/1990-01-01/i)).toBeInTheDocument();

    // Calcula la edad esperada
    const calculateAge = (birthDate) => {
      const today = new Date('2024-10-08'); // Fecha fija para el test
      const birth = new Date(birthDate);
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      return age;
    };

    const expectedAge = calculateAge('1990-01-01');
    expect(screen.getByText(`${expectedAge} año(s)`)).toBeInTheDocument();

    // Verifica que los botones de toggle estén presentes
    expect(screen.getByText(/Comités/i)).toBeInTheDocument();
    expect(screen.getByText(/Solicitudes/i)).toBeInTheDocument();
    expect(screen.getByText(/Bitácoras/i)).toBeInTheDocument();
  });
});
