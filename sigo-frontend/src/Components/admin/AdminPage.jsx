import React, { useEffect, useState } from 'react';
import Button from 'react-bootstrap/Button';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import { FaSave, FaTrash, FaUserCog, FaUserEdit, FaUserPlus } from 'react-icons/fa';
import { FaPenToSquare } from "react-icons/fa6";
import { useAuth } from '../../auth/AuthContext';
import AuthService from '../../services/AuthService';
import showNotification, { NOTIFICATION_MESSAGES, NOTIFICATION_TYPES } from '../../services/NotificationService';
import UserService from '../../services/UserService';
import '../../styles/botones_iconos.css';
import '../../styles/botones_textuales.css';
import '../../styles/modal.css';
import '../../styles/texto.css';
import GenerarModal, { useModal } from '../GenerarModal';
import GenerarTabla from '../GenerarTabla';

function AdminPage() {
  const [users, setUsers] = useState([]);
  const { token, userName } = useAuth();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    rut: '',
    password: '',
    confirmPassword: '',
    nombres: '',
    apellidos: '',
    telefono: '',
    correo: '',
    role: '',
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const { modals, toggleModal } = useModal({
    createUserModal: false,
    deleteUserModal: false
  });

  const [userId, setUserId] = useState(null);
  const handleOpenDeleteUser = (id) => {
    setUserId(id);
    toggleModal('deleteUserModal', true);
  };
  const handleCloseDeleteUser = () => {
    setUserId(null);
    toggleModal('deleteUserModal', false);
  };

  useEffect(() => {
    if (token) {
      fetchUsers();
    }
  }, [token]);

  const fetchUsers = async () => {
    try {
      const userService = new UserService(token);
      const response = await userService.getAllUsers();

      // Filtra los usuarios para excluir el que deseas eliminar
      const filteredUsers = response.data.filter(user => user.username !== userName);
      setUsers(filteredUsers); // Actualiza el estado con la lista filtrada
    } catch (error) {
      console.log('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (event) => {
    event.preventDefault();
    try {
      const userService = new UserService(token);
      await userService.deleteUser(userId);
      showNotification(NOTIFICATION_MESSAGES.USUARIO_DELETE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
      fetchUsers();
      handleCloseDeleteUser();
    } catch (error) {
      showNotification(NOTIFICATION_MESSAGES.USUARIO_DELETE_ERROR, NOTIFICATION_TYPES.ERROR);
      console.error('Error deleting user:', error);
    }
  };

  const handleUpdateUser = async (e) => {
  e.preventDefault();
    try {
        const userService = new UserService(token);
        const { password, confirmPassword, ...dataToSend } = formData;
        await userService.updateUser(selectedUser.id, dataToSend);
        showNotification(NOTIFICATION_MESSAGES.USUARIO_EDIT_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
        fetchUsers(); // Refresca la lista de usuarios después de la actualización
        toggleModal('editUserModal', false);
        setSelectedUser(null);
    } catch (error) {
        showNotification(NOTIFICATION_MESSAGES.USUARIO_EDIT_ERROR, NOTIFICATION_TYPES.ERROR);
    }
};

  const handleUpdateClick = (user) => {
      setSelectedUser(user);
      setFormData({
          username: user.username,
          rut: user.rut,
          password: '',
          confirmPassword: '',
          nombres: user.nombres,
          apellidos: user.apellidos,
          telefono: user.telefono,
          correo: user.correo,
          role: user.role,
      });
      toggleModal('editUserModal', true);
  };

  //CREACION DE NUEVO USUARIO
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Verificar que las contraseñas coincidan
    if (formData.password !== formData.confirmPassword) {
      showNotification('Las contraseñas no coinciden.', NOTIFICATION_TYPES.ERROR);
      return;
    }

    try {
      const { confirmPassword, ...dataToSend } = formData; // Excluye confirmPassword
      await AuthService.register(dataToSend);
      showNotification(NOTIFICATION_MESSAGES.USUARIO_CREATE_SUCCESS, NOTIFICATION_TYPES.SUCCESS);
      fetchUsers();
      toggleModal('createUserModal', false);

      setFormData({ username: '', password: '', confirmPassword: '' , rut: '', nombres: '', apellidos: '', telefono: '' ,correo: '', role: '' });
    } catch (error) {
      console.error('Error al crear el usuario:', error.response || error.message || error);
      showNotification(error.response.data, NOTIFICATION_TYPES.ERROR);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const closeModal = (modalName) => {
    setFormData({ username: '', password: '', confirmPassword: '' , rut: '', nombres: '', apellidos: '', telefono: '', correo: '', role: '' });
    toggleModal(modalName, false);
  };


  const columnas = [
    { titulo: 'Nombre de Usuario', campo: 'username' },
    { titulo: 'Nombre', campo: 'nombres' },
    { titulo: 'Apellido', campo: 'apellidos' },
    { titulo: 'RUT', campo: 'rut' },
    { titulo: 'Teléfono', campo: 'telefono' },
    { titulo: 'Correo', campo: 'correo' },
    { titulo: 'Rol', campo: 'role' },
    {
      titulo: '',
      campo: (fila) => (
        <div key={fila.id}  style={{ whiteSpace: 'nowrap' }}>
          <FaPenToSquare
            className="icon-azul me-2"
            onClick={() => handleUpdateClick(fila)}
          />
          <FaTrash
            className="icon-rojo"
            onClick={() => handleOpenDeleteUser(fila.id)}
          />
          {/* <button className='btn btn-primary me-1' onClick={() => handleUpdateClick(fila)}>Actualizar</button>
          <button className='btn btn-danger' onClick={() => deleteUser(fila.id)}>Eliminar</button> */}
        </div>
      ),
    },
  ];


  if (loading) {
    return <div>Loading users...</div>;
  }

  return (
    <div className="container mt-5">
      <div className="user-management-container">
        <h2 className="txt-title" style={{ color: '#3484D9' }}>
          <FaUserCog className="me-2" />Permisos de Usuarios
        </h2>
        <GenerarTabla
          columnas={columnas}
          datos={users.length === 0 ? [{ id: '', nombres: 'No se encuentran usuarios', correo: '' }] : users}
          ordenInicial={{ columna: 'id', direccion: 'asc' }}
          filasPorPagina={10}
          paginador="paginador-azul"
        />

        <div className="contenedor-flotantes-der">
          <OverlayTrigger
            placement="left"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id="tooltip-create">Crear usuario</Tooltip>}
          >
            <Button className="btn-central btn-azul" onClick={() => toggleModal('createUserModal', true)}>
              <FaUserPlus size={32} />
            </Button>
          </OverlayTrigger>
        </div>

        <GenerarModal
          showModal={modals.createUserModal}
          handleCloseModal={() => closeModal('createUserModal')}
          title={<div className="modal-azul"><FaUserPlus className="me-2"/>Crear Usuario</div>}
          submitButton={<Button className="btn-textual btn-azul" type="submit" ><FaUserPlus className="me-2"/>Crear</Button>}
          formFields={[
            { type: 'text', id: 'username', name: 'username', label: 'Nombre de Usuario', placeholder: 'Ingrese el nombre de usuario', required: true, onChange: handleInputChange },
            { type: 'password', id: 'password', name: 'password', label: 'Contraseña', placeholder: 'Ingrese la contraseña', required: true, onChange: handleInputChange },
            { type: 'password', id: 'confirmPassword', name: 'confirmPassword', label: 'Repetir Contraseña', placeholder: 'Repita la contraseña', required: true, onChange: handleInputChange},
            { type: "text", id: "rut", label: "RUT", placeholder: "Ingrese el RUT sin puntos y con guión", required: true, pattern: "^d{8}-[dKk]$", value: formData.rut, onChange: handleInputChange},
            { type: 'text', id: 'nombres', name: 'nombres', label: 'Nombre', placeholder: 'Ingrese el nombre', required: true, onChange: handleInputChange },
            { type: 'text', id: 'apellidos', name: 'apellidos', label: 'Apellidos', placeholder: 'Ingrese el apellidos', required: true, onChange: handleInputChange },
            { type: 'tel', id: 'telefono', label: 'Teléfono', placeholder: 'Ingrese el número de teléfono', onChange: handleInputChange },
            { type: 'text', id: 'correo', name: 'correo', label: 'Correo', placeholder: 'Ingrese el correo', required: true, onChange: handleInputChange },
            { type: 'select', id: 'role', name: 'role', label: 'Rol', options: [
              { value: 'GESTOR', label: 'Gestor oncologico' },
              { value: 'LECTOR', label: 'Lector' },
              { value: 'MEDICO', label: 'Medico' },
            ], placeholder: 'Seleccione el rol', required: true, onChange: handleInputChange },
          ]}

          formData={formData}
          handleSubmit={handleSubmit}
        />
        
        <GenerarModal
          showModal={modals.editUserModal}
          handleCloseModal={() => closeModal('editUserModal')}
          title={<div className="modal-azul"><FaUserEdit className="me-2"/>Editar Usuario</div>}
          submitButton={<Button className="btn-textual btn-azul" type="submit" ><FaSave className="me-2"/>Guardar</Button>}
          formFields={[
            { type: 'text', id: 'username', name: 'username', label: 'Nombre de Usuario', placeholder: 'Ingrese el nombre de usuario', required: true, value: formData.username, onChange: handleInputChange },
            { type: "text", id: "rut", label: "RUT", placeholder: "Ingrese el RUT sin puntos y con guión", required: true, pattern: "^d{8}-[dKk]$", value: formData.rut, onChange: handleInputChange},
            { type: 'text', id: 'nombres', name: 'nombres', label: 'Nombre', placeholder: 'Ingrese el nombre', required: true, value: formData.nombres, onChange: handleInputChange },
            { type: 'text', id: 'apellidos', name: 'apellidos', label: 'Apellido', placeholder: 'Ingrese el apellido', required: true, value: formData.apellidos, onChange: handleInputChange },
            { type: 'tel', id: 'telefono', label: 'Teléfono', placeholder: 'Ingrese el número de teléfono', value: formData.telefono, onChange: handleInputChange },
            { type: 'text', id: 'correo', name: 'correo', label: 'Correo', placeholder: 'Ingrese el correo', required: true, value: formData.correo, onChange: handleInputChange },
            { type: 'select', id: 'role', name: 'role', label: 'Rol', options: [
              { value: 'GESTOR', label: 'Gestor oncologico' },
              { value: 'LECTOR', label: 'Lector' },
              { value: 'MEDICO', label: 'Medico' },
            ], placeholder: 'Seleccione el rol', required: true, value: formData.role, onChange: handleInputChange },
          ]}
          formData={formData}
          handleSubmit={handleUpdateUser}
          notification={{ success: '', error: '', code: '' }}
        />

        <GenerarModal
          showModal={modals.deleteUserModal}
          handleCloseModal={handleCloseDeleteUser}
          title={<div className="modal-rojo"><FaTrash className="me-2" />Eliminar Bitácora</div>}
          submitButton={
            <Button className="btn-textual btn-rojo me-2" type="submit" disabled={loading}>
              <FaTrash className="me-2"/>{loading ? "Eliminando..." : "Eliminar"}
            </Button>
          }
          bodyText={"Se requiere confirmación para eliminar la bitácora definitivamente. Esta acción es irreversible."}
          handleSubmit={deleteUser}
        />

      </div>
    </div>
  );
}

export default AdminPage;
