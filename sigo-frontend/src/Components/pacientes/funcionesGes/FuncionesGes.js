
import PacienteService from "../../../services/PacienteService";
import { useAuth } from "../../../auth/AuthContext";
import { add, format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';



class FuncionesGes {

    /*
    Funcion para manejar los casos GES desde la FICHA MEDICA, retorna una fecha
    TAMIZAJE
    */

    gesEnModalPacienteAux(dias) {
        //Actualizar 'FechaLimite' del paciente de rut 'rut_paciente'
        const fechaActual = new Date();
        let fechaZonaSantiago = toZonedTime(fechaActual, 'America/Santiago');
        fechaZonaSantiago = add(fechaZonaSantiago, { days: dias });
        console.log('a', typeof format(fechaZonaSantiago, 'yyyy-MM-dd'));
        return format(fechaZonaSantiago, 'yyyy-MM-dd');
    }

    gesEnModalPaciente(tipoGes){ 

        //Caso 1 + 40
        if(tipoGes == 'Cáncer cérvico uterino') {
            return this.gesEnModalPacienteAux(40);
        } else if (tipoGes == 'Cáncer de mama') { // Caso 3
            return this.gesEnModalPacienteAux(45);
        } else if (tipoGes == 'Cáncer en personas menores de 15 años - Leucemias') { // Caso 4
            return this.gesEnModalPacienteAux(14);
        } else if (tipoGes == 'Cáncer de testículo en personas de 15 años y más') { // Caso 5
            return this.gesEnModalPacienteAux(30);
        }else if (tipoGes == 'Linfomas en personas de 15 años y más'){ //caso 6
            return this.gesEnModalPacienteAux(35);
        }else if (tipoGes == 'Cáncer gástrico') { //caso 7
            return this.gesEnModalPacienteAux(30);
        }else {
            return null;
        }

    }

    /*
    Funcion para manjera la creación de diagnosticos de un paciente GES
    ETAPIFICACION
    */
   gesModalDiagnosticoAux (rutFijo, role, rutTratante) {
        return {
            rutPaciente: rutFijo || "",
            rutTratante: (role === "MEDICO") ? rutTratante : "",
            ticketId: "",
            nombreTratante: "",
            especialidad: "Cx Torax", // Modificar o quitar
            tipo: "",
            etapa: "",
            fechaSolicitud: this.gesEnModalPacienteAux(0),
            fechaActualizacion: this.gesEnModalPacienteAux(0),
            fechaLimite: "",
            estado: 0,
            observaciones: "",
            comentarios: "",
            ambulatorio: 1,
            ges: 1,
        }
   }
    gesModalDiagnostico(tipoGes, diagnostico, rutFijo, role, rutTratante ){
        if (tipoGes == 'Cáncer cérvico uterino' && diagnostico == 'C53') { // Caso 1
            // Crear solicitud de etapaficación
            const solicitud = this.gesModalDiagnosticoAux(rutFijo, role, rutTratante);
            solicitud.fechaLimite = this.gesEnModalPacienteAux(20);
            solicitud.tipo = 'Etapificación';
            return solicitud;
        } else if (tipoGes == 'Cáncer de mama' && diagnostico == 'C50') { // Caso 3
            const solicitud = this.gesModalDiagnosticoAux(rutFijo, role, rutTratante);
            solicitud.fechaLimite = this.gesEnModalPacienteAux(45);
            solicitud.tipo = 'Etapificación';
            return solicitud;
        } else if (tipoGes == 'Cáncer de testículo en personas de 15 años y más' && diagnostico == 'C62') { // Caso 5
            const solicitud = this.gesModalDiagnosticoAux(rutFijo, role, rutTratante);
            solicitud.fechaLimite = this.gesEnModalPacienteAux(30);
            solicitud.tipo = 'Etapificación';
            return solicitud;
        } else if (tipoGes == 'Linfomas en personas de 15 años y más' && ['C81', 'C82', 'C83'].includes(diagnostico)) { // caso 6
            const solicitud = this.gesModalDiagnosticoAux(rutFijo, role, rutTratante);
            solicitud.fechaLimite = this.gesEnModalPacienteAux(30);
            solicitud.tipo = 'Etapificación';
            return solicitud;
        }else {
            return {};
        }
    }

    //Funciones para asignar la fecha limite automaticamente cuando se crea una solicitud GES
    //PLAZOS

    gesModaSolicitudlAux(dias, setformData, flag = true, setIsSolicitudGes){
        if (flag) {
            const fechaActual = new Date();
            let fechaZonaSantiago = toZonedTime(fechaActual, 'America/Santiago');
            fechaZonaSantiago = add(fechaZonaSantiago, { days: dias });
            setformData((prevData) => ({
                ...prevData,
                fechaLimite: format(fechaZonaSantiago, 'yyyy-MM-dd'),
                ges: 1,
            }));
            setIsSolicitudGes(true);
        } else {
            setformData((prevData) => ({
                ...prevData,
                fechaLimite: "",
                ges: 0,
            }));
            setIsSolicitudGes(false);
        }
        
    }

    gesModalSolicitud(tipoGes, tipoSolicitud, setformData, setIsSolicitudGes) {
        // Hacer cada caso
        //Caso 1;
        if ( tipoGes == 'Cáncer cérvico uterino' ) {
            if ( ['Hormonoterapia', 'Quimioterapia', 'Radioterapia', 'PAP'].includes(tipoSolicitud) ) {
                this.gesModaSolicitudlAux(20, setformData, true, setIsSolicitudGes);
            } else if (tipoSolicitud == 'Control') {
                this.gesModaSolicitudlAux(90, setformData, true, setIsSolicitudGes);
            } else {
                this.gesModaSolicitudlAux(20, setformData,false, setIsSolicitudGes);
            }
            
        } else if (tipoGes == 'Alivio del dolor y cuidados paliativos por cáncer avanzado') { // Caso 2
            if ( tipoSolicitud == 'Cuidados paliativos') {
                this.gesModaSolicitudlAux(5, setformData, true, setIsSolicitudGes);
            } else {
                this.gesModaSolicitudlAux(20, setformData, false, setIsSolicitudGes);
            }
        } else if (tipoGes == 'Cáncer de mama' ) { // Caso 3
            if ( tipoSolicitud == 'Tratamiento primario' ) {
                this.gesModaSolicitudlAux(30, setformData, true, setIsSolicitudGes);
            } else if ( ['Hormonoterapia', 'Quimioterapia', 'Radioterapia'].includes(tipoSolicitud) ) {
                this.gesModaSolicitudlAux(20, setformData, true, setIsSolicitudGes);
            } else if ( tipoSolicitud == 'Control' ) {
                this.gesModaSolicitudlAux(90, setformData, true, setIsSolicitudGes);
            } else {
                this.gesModaSolicitudlAux(30, setformData, false, setIsSolicitudGes);
            }
        } else if (tipoGes == 'Cáncer en personas menores de 15 años - Leucemias') { //Caso 4
            if ( tipoSolicitud == 'Quimioterapia') {
                this.gesModaSolicitudlAux(1, setformData, true, setIsSolicitudGes);
            } else if ( tipoSolicitud == 'Radioterapia' ) {
                this.gesModaSolicitudlAux(10, setformData, true, setIsSolicitudGes);
            } else if ( tipoSolicitud == 'Cirugía') {
                this.gesModaSolicitudlAux(14, setformData, true, setIsSolicitudGes);
            } else if ( tipoSolicitud == 'Control' ) {
                this.gesModaSolicitudlAux(7, setformData, true, setIsSolicitudGes);
            } else {
                this.gesModaSolicitudlAux(30, setformData, false, setIsSolicitudGes);
            }
        } else if (tipoGes == 'Cáncer de testículo en personas de 15 años y más') { //caso 5
            if ( tipoSolicitud == 'Cirugía' ) {
                this.gesModaSolicitudlAux(15, setformData, true, setIsSolicitudGes);
            } else if ( ['Quimioterapia', 'TRH', 'Control'].includes(tipoSolicitud) ) {
                this.gesModaSolicitudlAux(30, setformData, true, setIsSolicitudGes);
            } else if ( tipoSolicitud == 'Radioterapia') {
                this.gesModaSolicitudlAux(45, setformData, true, setIsSolicitudGes);
            } else {
                this.gesModaSolicitudlAux(30, setformData, false, setIsSolicitudGes);
            }
        } else if (tipoGes == 'Linfomas en personas de 15 años y más') { //caso 6
            if (tipoSolicitud == 'Radioterapia') {
                this.gesModaSolicitudlAux(25, setformData, true, setIsSolicitudGes);
            } else if (tipoSolicitud == 'Quimioterapia') {
                this.gesModaSolicitudlAux(10, setformData, true, setIsSolicitudGes);
            } else if (tipoSolicitud == 'Control') {
                this.gesModaSolicitudlAux(30, setformData, true, setIsSolicitudGes);
            } else {
                this.gesModaSolicitudlAux(30, setformData, false, setIsSolicitudGes);
            }
        } else if (tipoGes == 'Cáncer gástrico') { //caso 7
            if (['Cirugía', 'Radioterapia', 'Quimioterapia'].includes(tipoSolicitud)){
                this.gesModaSolicitudlAux(30, setformData, true, setIsSolicitudGes);
            } else {
                this.gesModaSolicitudlAux(30, setformData, false, setIsSolicitudGes);
            }
        }
        
    }

    // Funciones para emitir automaticamente una solicitud cuando se actualiza el diagnostico del paciente


}

export default FuncionesGes;