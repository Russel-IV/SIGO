import React, { useRef, useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import { FaSpinner, FaTrash } from 'react-icons/fa';
import { FaFileImport, FaFilePdf, FaXmark } from "react-icons/fa6";
import '../../styles/botones_colores.css';
import '../../styles/botones_textuales.css';
import '../../styles/modal.css';

const SubirArchivo = ({ showModal, handleCloseModal, listaImagenes, handleDeleteFile, handleSumitExamen, imagenSeleccionada, setImagenSeleccionada }) => {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const dropAreaRef = useRef(null);

  const handleDropAreaClick = () => {
    // Simula un clic en el input de archivo
    dropAreaRef.current.click();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => setDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      setImagenSeleccionada(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (imagenSeleccionada == null) {
      console.log('Por favor selecciona un archivo');
      return;
    }

    setLoading(true); // Activar el estado de carga

    try {
      await handleSumitExamen(e);
      handleCloseModal(); // Cierra el modal después de subir el archivo
    } catch (error) {
      console.log('Error al subir el archivo', error);
    } finally {
      setLoading(false); // Desactivar el estado de carga después de completar la subida
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true); // Activar el estado de eliminación

    try {
      await handleDeleteFile(id); // Asumiendo que este método maneja la eliminación del archivo
      handleCloseModal(); // Cierra el modal después de eliminar el archivo
    } catch (error) {
      console.log('Error al eliminar el archivo', error);
    } finally {
      setDeleting(false); // Desactivar el estado de eliminación después de completar la acción
    }
  };

  return (
    <Modal
      className="modal"
      show={showModal}
      onHide={handleCloseModal}
      centered
      backdrop="static"
      keyboard={false}
    >
      <Modal.Header>
        <Modal.Title>
            <div className="modal-rojo"><FaFilePdf className="me-2"/>Gestionar PDF</div>
        </Modal.Title>
      </Modal.Header>
    
      <Modal.Body>
        <div style={{ padding: "20px", textAlign: "center" }}>
          {/* Zona de arrastrar y soltar */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleDropAreaClick} // Agregar manejador de clics
            style={{
              border: dragging ? "2px dashed #4CAF50" : "2px dashed #aaa",
              padding: "30px",
              borderRadius: "10px",
              backgroundColor: dragging ? "#e6ffee" : "#f9f9f9",
              color: "#555",
              cursor: "pointer",
              marginBottom: "15px",
              pointerEvents: loading || deleting ? "none" : "auto" // Desactiva la interacción durante la carga o eliminación
            }}
          >
            {imagenSeleccionada ? (
              <p>Archivo seleccionado para subir: <strong>{imagenSeleccionada.name}</strong></p>
            ) : (
              <p style={{ fontStyle: 'italic' }}>Arrastra y suelta un archivo o haz clic para importarlo desde el explorador de archivos</p>
            )}
          </div>

          <input
            id="file-upload"
            type="file"
            onChange={(e) => setImagenSeleccionada(e.target.files[0])}
            style={{ display: "none" }}
            ref={dropAreaRef} // Asignar ref al input
            disabled={loading || deleting} // Desactiva el input durante la carga o eliminación
          />
        </div>
      </Modal.Body>
    
      <Modal.Footer>
        <Button
          type="submit"
          onClick={handleSubmit} // Cambiado para usar el evento de clic en lugar de submit
          disabled={!imagenSeleccionada || loading || deleting}
          className='btn-textual btn-azul me-2'
        >
          {
            loading
            ? <FaSpinner className="me-2"/>
            : <FaFileImport className="me-2"/>
          }
          Subir
      </Button>

        <Button
          onClick={() => handleDelete(listaImagenes[0].id)} // Llama a la función de eliminar
          className='btn-textual btn-rojo me-2'
          disabled={listaImagenes.length === 0 || deleting} // Desactiva el botón si no hay imágenes o se está eliminando
        >
          {
            deleting
            ? <FaSpinner className="me-2"/>
            : <FaTrash className="me-2"/>
          }
          Eliminar
        </Button>

        <Button className='btn-textual btn-sist-rojo' onClick={handleCloseModal}>
          <FaXmark className="me-2" />Cancelar
        </Button>
    </Modal.Footer>
  </Modal>
  );
};

export default SubirArchivo;
