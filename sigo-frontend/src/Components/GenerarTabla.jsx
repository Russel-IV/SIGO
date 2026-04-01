import React, { useEffect, useState } from 'react';
import { Pagination, Table } from 'react-bootstrap';
import { FaDownLong, FaUpLong } from "react-icons/fa6";
import '../styles/paginador.css';

function GenerarTabla({ columnas, datos, ordenInicial, handleRowClick, filasPorPagina = 10, paginador = 'paginador-sigo' }) {
    // --- Variables ---
    const [orden, setOrden] = useState({
        columna: ordenInicial?.columna || null,
        direccion: ordenInicial?.direccion || 'asc',
    });
    const [paginaActual, setPaginaActual] = useState(1);
    const [hoveredColumn, setHoveredColumn] = useState(null);

    // --- Funciones ---
    const handleSort = (campo, campo2 = null) => {
        const isAsc = orden.columna === campo && orden.direccion === 'asc';
        setOrden({
            columna: campo,
            campo2: campo2,  // Guardar campo2 si está presente
            direccion: isAsc ? 'desc' : 'asc',
        });
    };

    const ordenarDatos = (datos) => {
        if (!orden.columna) return datos;
        return [...datos].sort((a, b) => {
            // Determina si se debe usar campo2 o el campo principal
            const valorA = orden.campo2 ? a[orden.campo2] : a[orden.columna];
            const valorB = orden.campo2 ? b[orden.campo2] : b[orden.columna];

            if (valorA < valorB) return orden.direccion === 'asc' ? -1 : 1;
            if (valorA > valorB) return orden.direccion === 'asc' ? 1 : -1;
            return 0;
        });
    };

    const datosOrdenados = ordenarDatos(datos);

    // Paginación
    const totalPaginas = filasPorPagina === -1 ? 1 : Math.ceil(datosOrdenados.length / filasPorPagina);

    useEffect(() => {
        // Si la página actual es mayor al número total de páginas, ajustarla
        if (paginaActual > totalPaginas) {
            setPaginaActual(totalPaginas > 0 ? totalPaginas : 1);
        }
    }, [datosOrdenados.length, totalPaginas, paginaActual]);

    const datosPaginados = filasPorPagina === -1
        ? datosOrdenados // Mostrar todos los datos si filasPorPagina es -1
        : datosOrdenados.slice((paginaActual - 1) * filasPorPagina, paginaActual * filasPorPagina);

    const cambiarPagina = (numeroPagina) => setPaginaActual(numeroPagina);

    // --- Renderizado ---
    return (
        <div className='container mt-2'>
            {/* Tabla */}
            <Table hover size="sm" responsive="md">
                <thead>
                    <tr>
                        {columnas.map((columna, index) => (
                            <th
                                key={index}
                                onClick={() => handleSort(columna.campo, columna.campo2)}
                                onMouseEnter={() => setHoveredColumn(index)}
                                onMouseLeave={() => setHoveredColumn(null)}
                                style={{
                                    cursor: 'pointer',
                                    backgroundColor: hoveredColumn === index ? '#e0e0e0' : 'transparent',
                                    transition: 'background-color 0.3s ease',
                                }}
                            >
                                {columna.titulo}
                                {orden.columna === columna.campo && (
                                    <span>
                                        {orden.direccion === 'asc' ? <FaUpLong /> : <FaDownLong />}
                                    </span>
                                )}
                                {orden.columna !== columna.campo && (
                                    <span style={{ visibility: 'hidden' }}>
                                        {orden.direccion === 'asc' ? <FaUpLong /> : <FaDownLong />}
                                    </span>
                                )}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {datosPaginados.map((fila, indexFila) => (
                        <tr
                            key={indexFila}
                            onClick={() => handleRowClick && handleRowClick(fila)}
                            style={{ cursor: handleRowClick ? 'pointer' : 'default' }}
                        >
                            {columnas.map((columna, indexColumna) => (
                                <td key={indexColumna}>
                                    {typeof columna.campo === 'function'
                                        ? columna.campo(fila)
                                        : fila[columna.campo]
                                    }
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </Table>

            {/* Paginador */}
            {filasPorPagina !== -1 && (
                <Pagination className={paginador}>
                    <Pagination.First onClick={() => cambiarPagina(1)} disabled={paginaActual === 1} />
                    <Pagination.Prev onClick={() => cambiarPagina(paginaActual - 1)} disabled={paginaActual === 1} />
                    {Array.from({ length: totalPaginas }, (_, index) => (
                        <Pagination.Item
                            key={index + 1}
                            active={index + 1 === paginaActual}
                            onClick={() => cambiarPagina(index + 1)}
                        >
                            {index + 1}
                        </Pagination.Item>
                    ))}
                    <Pagination.Next onClick={() => cambiarPagina(paginaActual + 1)} disabled={paginaActual === totalPaginas} />
                    <Pagination.Last onClick={() => cambiarPagina(totalPaginas)} disabled={paginaActual === totalPaginas} />
                </Pagination>
            )}
        </div>
    );
}

export default GenerarTabla;

export const calcularEdad = (fechaNacimiento) => {
    // Verificar si la fecha de nacimiento está definida
    if (!fechaNacimiento) {
        return null; // o puedes devolver un valor por defecto, como 0 o un mensaje de error
    }

    // Dividir la fecha en día, mes y año usando el formato DD/MM/YYYY
    const [dia, mes, anio] = fechaNacimiento.split('/').map(Number);

    // Crear un objeto Date con los valores correctamente interpretados
    const nacimiento = new Date(anio, mes - 1, dia); // Mes empieza desde 0, así que restamos 1

    const hoy = new Date();
    let edad = hoy.getFullYear() - nacimiento.getFullYear();

    // Verificar si el cumpleaños de este año aún no ha pasado
    const diferenciaMeses = hoy.getMonth() - nacimiento.getMonth();
    if (
        diferenciaMeses < 0 ||
        (diferenciaMeses === 0 && hoy.getDate() < nacimiento.getDate())
    ) {
        edad--;
    }

    return edad;
};
