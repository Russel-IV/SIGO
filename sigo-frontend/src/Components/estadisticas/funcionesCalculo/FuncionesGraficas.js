import UserService from "../../../services/UserService";
import { useAuth } from "../../../auth/AuthContext";
import SolicitudService from "../../../services/SolicitudService";

// const {token , role} = useAuth();


// Función para convertir una fecha en formato 'DD/MM/YYYY' a un objeto Date
function convertirFecha(fechaString) {
    const [dia, mes, año] = fechaString.split('/').map(Number);
    return new Date(año, mes - 1, dia); // Restamos 1 al mes porque JavaScript usa meses de 0-11
}

// Funciona para la gráfica 1
function unoTransformarABimestral(datos) {
    const bimestres = [];
    const mesesBimestrales = [
        { nombre: 'ene-feb', indice: 0 },
        { nombre: 'mar-abr', indice: 2 },
        { nombre: 'may-jun', indice: 4 },
        { nombre: 'jul-ago', indice: 6 },
        { nombre: 'sep-oct', indice: 8 },
        { nombre: 'nov-dic', indice: 10 }
    ];

    mesesBimestrales.forEach(bimestre => {
        const mes1 = datos[bimestre.indice];
        const mes2 = datos[bimestre.indice + 1];

        bimestres.push({
            mes: bimestre.nombre,
            count: mes1.count + mes2.count
        });
    });

    return bimestres;
}

function unoTransformarATrimestral(datos) {
    const trimestres = [];
    const mesesTrimestrales = [
        { nombre: 'ene-feb-mar', indice: 0 },
        { nombre: 'abr-may-jun', indice: 3 },
        { nombre: 'jul-ago-sep', indice: 6 },
        { nombre: 'oct-nov-dic', indice: 9 }
    ];

    mesesTrimestrales.forEach(trimestre => {
        const mes1 = datos[trimestre.indice];
        const mes2 = datos[trimestre.indice + 1];
        const mes3 = datos[trimestre.indice + 2];

        trimestres.push({
            mes: trimestre.nombre,
            count: mes1.count + mes2.count + mes3.count
        });
    });

    return trimestres;
}

// Funciones para la gráfica 4
function transformarABimestral(datos) {
    const bimestres = [];
    const mesesBimestrales = [
        { nombre: 'ene-feb', indice: 0 },
        { nombre: 'mar-abr', indice: 2 },
        { nombre: 'may-jun', indice: 4 },
        { nombre: 'jul-ago', indice: 6 },
        { nombre: 'sep-oct', indice: 8 },
        { nombre: 'nov-dic', indice: 10 }
    ];

    mesesBimestrales.forEach(bimestre => {
        const mes1 = datos[bimestre.indice];
        const mes2 = datos[bimestre.indice + 1];

        bimestres.push({
            mes: bimestre.nombre,
            registrados: mes1.registrados + mes2.registrados,
            fallecidos: mes1.fallecidos + mes2.fallecidos,
        });
    });

    return bimestres;
}

function transformarATrimestral(datos) {
    const trimestres = [];
    const mesesTrimestrales = [
        { nombre: 'ene-feb-mar', indice: 0 },
        { nombre: 'abr-may-jun', indice: 3 },
        { nombre: 'jul-ago-sep', indice: 6 },
        { nombre: 'oct-nov-dic', indice: 9 }
    ];

    mesesTrimestrales.forEach(trimestre => {
        const mes1 = datos[trimestre.indice];
        const mes2 = datos[trimestre.indice + 1];
        const mes3 = datos[trimestre.indice + 2];

        trimestres.push({
            mes: trimestre.nombre,
            registrados: mes1.registrados + mes2.registrados + mes3.registrados,
            fallecidos: mes1.fallecidos + mes2.fallecidos + mes3.fallecidos,
        });
    });

    return trimestres;
}

class FuncionesGraficas {
// -----------Funciones para la gráfica 1-----------

    unoDataUltimoAnio(pacientes, ano=new Date().getFullYear(), cie10_diagnotisco) {
        /*
        Parametros:
            pacientes: array de los pacientes
            ano: anio al que pertenecen los datos
            diagnostico: nombre del conjunto de determinados tipos de cancer.
        Retorna un array del tipo:
            {dataAnual: [{mes: 'enero', count: 4},
                {mes: string, count: int},
                ...]},
            dataBimestral: ...}
        */
        const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
        const anoActual = ano;
        const conteoPorMes = {};
        let fechaDiagnostico;
        for (const persona of pacientes){
            for (const diagnostico of persona.diagnosticos){ //Acá estamos en el objeto 'diagnostico'
                    let cie10 = diagnostico.cie10;
                    if (cie10.length > 3){cie10 = cie10.slice(0,-1)}; //Consideramos solo los primeros 2 digitos

                if(cie10 == cie10_diagnotisco){//Solamente hacer el calculo si coincide con el C10 que el usuario quiere
                    fechaDiagnostico = convertirFecha(diagnostico.fecha);
                    if ( fechaDiagnostico.getFullYear() == anoActual ){ // == sí o sí, para no tener problemas de int a str
                        const mesDiagnostico = fechaDiagnostico.getMonth();
                        const nombreMesDiagnostico = meses[mesDiagnostico];
                        if (!conteoPorMes[nombreMesDiagnostico]){
                            conteoPorMes[nombreMesDiagnostico] = 1;
                        } else {
                            conteoPorMes[nombreMesDiagnostico] += 1;
                        }
                        
                    }
                } 
            }
        }
        const dataAnual = meses.map(mes => ({
            mes,
            count: conteoPorMes[mes] || 0
          }));


        const dataBimestral = unoTransformarABimestral(dataAnual);
        const dataTrimestral = unoTransformarATrimestral(dataAnual);

        return {
            dataAnual: dataAnual,
            dataBimestral: dataBimestral,
            dataTrimestral: dataTrimestral
        }
    }
    

// -----------hasta aquí-----------

// -----------Funciones para la gráfica 2-----------
    dosDataUltimoAnio(comites, ano=new Date().getFullYear(), unidad) {
        /*
        Parametros:
            comites: array de los comites totales
            ano: anio al que pertenecen los datos
            unidad: unidad a la que pertenecen los comites
        Return:
            un array del tipo:
            {dataAnual: [{mes: 'enero', count: 4},
                {mes: string, count: int},
                ...]},
            dataBimestral: ...}
        */
        const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
        const anoActual = ano;
        const conteoPorMes = {};
        let fechaComite;
        let fechaPresentacion;

        for (const comite of comites){
            if(comite.unidad == unidad){
                fechaPresentacion = convertirFecha(comite.fechaPresentacion);
                if( fechaPresentacion.getFullYear() == anoActual) {
                    const mesPresentacion = fechaPresentacion.getMonth();
                    const nombreMesPresentacion = meses[mesPresentacion];
    
                    if (!conteoPorMes[nombreMesPresentacion]) {
                        conteoPorMes[nombreMesPresentacion] = 1;
                    } else {
                        conteoPorMes[nombreMesPresentacion] += 1;
                    }
                }
            }
        }

        const dataAnual = meses.map(mes => ({
            mes,
            count: conteoPorMes[mes] || 0
        }));

        const dataBimestral = unoTransformarABimestral(dataAnual);
        const dataTrimestral = unoTransformarATrimestral(dataAnual);

        return {
            dataAnual: dataAnual,
            dataBimestral: dataBimestral,
            dataTrimestral: dataTrimestral
        }
    }
// -----------hasta aquí-----------

// -----------Funciones para la gráfica 4-----------

    // Se espera que lada data sea un array []
    cuatroDataUltimoAnio(data, ano=new Date().getFullYear()) {
        /*
        Retorna un array del tipo: [{mes: 'enero', fallecidos: int, registrados: int}, {} ...]
        Parametros:
            ano: anio a considerar
        */
        const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
        const anoActual = ano;
        const conteoPorMes = {};
        let fechaIngresoPaciente;
        let fechaDefuncionPaciente;

        for(const paciente of data){
            // Procesar fecha de registro si es del año actual
            fechaIngresoPaciente = convertirFecha(paciente.fechaIngreso);
            if ( fechaIngresoPaciente.getFullYear() == anoActual) {
                const mesRegistro = fechaIngresoPaciente.getMonth(); // Retorna un numero 0 - 11
                const nombreMesRegistro = meses[mesRegistro]; 
                
                if (!conteoPorMes[nombreMesRegistro]) { //Por primera vez
                    conteoPorMes[nombreMesRegistro] = { mes: nombreMesRegistro, registrados: 0, fallecidos: 0 };
                }
                conteoPorMes[nombreMesRegistro].registrados++;
            }
    
            // Procesar fecha de defunción si es del año actual
            if(paciente.fechaDefuncion !== null){ //Verificar que no sea null
                fechaDefuncionPaciente = convertirFecha(paciente.fechaDefuncion);
                if (fechaDefuncionPaciente.getFullYear() == anoActual) {
                    const mesDefuncion = fechaDefuncionPaciente.getMonth();
                    const nombreMesDefuncion = meses[mesDefuncion];
                    
                    if (!conteoPorMes[nombreMesDefuncion]) {
                        conteoPorMes[nombreMesDefuncion] = { mes: nombreMesDefuncion, registrados: 0, fallecidos: 0 };
                    } // un else?
                    conteoPorMes[nombreMesDefuncion].fallecidos++;
                }
            }
            
        }    
        // Convertir el objeto a un arreglo ordenado por mes
        const dataAnual = meses.map(mes => conteoPorMes[mes] || { mes, registrados: 0, fallecidos: 0 });

        //Acá empezamos a guardar los respectivos valores para los demás meses (bimestre, trimestre, ,etc)
        const dataBimestral = transformarABimestral(dataAnual);
        const dataTrimestral = transformarATrimestral(dataAnual);

        return {
            dataAnual: dataAnual,
            dataBimestral: dataBimestral,
            dataTrimestral: dataTrimestral
        }
    }

    cuatroDataBimestral(solicitudes, anio=new Date().getFullYear()){

    }


// -----------hasta aquí-----------

// -----------Funciones para la gráfica 1 GES-----------
    unoDataUltimoAnioGes(solicitudes, ano=new Date().getFullYear(), flag_todos = true, nombre_medico) {
        /*
        Parametros:
            data: un array del tipo: 
            anio: year que se considera para 
         */

        if (flag_todos = true) {
            const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
            const anoActual = ano;
            const conteoPorMes = {};
    
            let fechaSolicitud;
    
            for(const solicitud of solicitudes) {
                fechaSolicitud = convertirFecha(solicitud.fechaSolicitud);
                if (fechaSolicitud.getFullYear() == anoActual && solicitud.ges == 1) { //cambias ges segun corresponda
                    const mesSolicitud = fechaSolicitud.getMonth();
                    const nombreMesSolicitud = meses[mesSolicitud];
    
                    if (!conteoPorMes[nombreMesSolicitud]) {
                        conteoPorMes[nombreMesSolicitud] = 1;
                    } else {
                        conteoPorMes[nombreMesSolicitud] += 1;
                    }
                }
            }
    
            const dataAnual = meses.map(mes => ({
                mes,
                count: conteoPorMes[mes] || 0
            }));
    
            const dataBimestral = unoTransformarABimestral(dataAnual);
            const dataTrimestral = unoTransformarATrimestral(dataAnual);
    
            return {
                dataAnual: dataAnual,
                dataBimestral: dataBimestral,
                dataTrimestral: dataTrimestral
            }
        }
    }
// -----------hasta aquí----------- 

// -----------Funciones para la gráfica 2 GES-----------
    dosDataUltimoAnioGes(solicitudes, ano=new Date().getFullYear(), flag_todos = true, nombre_medico) {
        /*
        Parametros:
            data: un array del tipo: 
            anio: year que se considera para 
         */

        

        if (flag_todos = true) {
            const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
            const anoActual = ano;
            const conteoPorMes = {};
    
            let fechaSolicitud;
            let fechaLimite; //Si una solicitud es ges sí o sí tiene fecha limite
            let estado;
            let fechaCompletado;
    
            for(const solicitud of solicitudes) {
                fechaSolicitud = convertirFecha(solicitud.fechaSolicitud);
                fechaLimite = solicitud.fechaLimite == null ? null : convertirFecha(solicitud.fechaLimite);
                fechaCompletado = solicitud.fechaCompletado == null ? null : convertirFecha(solicitud.fechaCompletado); // Si es null podría tirar errores
                estado = solicitud.estado;

                if (fechaSolicitud.getFullYear() == anoActual && solicitud.ges == 1 && fechaCompletado != null && fechaLimite!= null && estado == 2 && fechaCompletado < fechaLimite) { //cambias ges segun corresponda
                    const mesSolicitud = fechaSolicitud.getMonth();
                    const nombreMesSolicitud = meses[mesSolicitud];
    
                    if (!conteoPorMes[nombreMesSolicitud]) {
                        conteoPorMes[nombreMesSolicitud] = 1;
                    } else {
                        conteoPorMes[nombreMesSolicitud] += 1;
                    }
                }
            }
    
            const dataAnual = meses.map(mes => ({
                mes,
                count: conteoPorMes[mes] || 0
            }));
    
            const dataBimestral = unoTransformarABimestral(dataAnual);
            const dataTrimestral = unoTransformarATrimestral(dataAnual);
    
            return {
                dataAnual: dataAnual,
                dataBimestral: dataBimestral,
                dataTrimestral: dataTrimestral
            }
        }
        
    }
// -----------hasta aquí-----------

// -----------Funciones para la gráfica 3 GES-----------
    tresDataUltimoAnioGes(solicitudes, ano=new Date().getFullYear(), flag_todos = true, nombre_medico) {
        /*
        Parametros:
            data: un array del tipo: 
            anio: year que se considera para 
        */

        

        if (flag_todos = true) {
            const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
            const anoActual = ano;
            const conteoPorMes = {};

            let fechaSolicitud;
            let fechaLimite; //Si una solicitud es ges sí o sí tiene fecha limite
            let fechaCompletado;
            let estado;

            for(const solicitud of solicitudes) {
                fechaSolicitud = convertirFecha(solicitud.fechaSolicitud);
                fechaLimite = solicitud.fechaLimite == null ? null : convertirFecha(solicitud.fechaLimite);
                fechaCompletado = solicitud.fechaCompletado == null ? null : convertirFecha(solicitud.fechaCompletado); // Si es null podría tirar errores
                estado = solicitud.estado;

                if (fechaSolicitud.getFullYear() == anoActual && solicitud.ges == 1 &&  fechaCompletado!=null  && fechaLimite < fechaCompletado ) { //cambias ges segun corresponda
                    const mesSolicitud = fechaSolicitud.getMonth();
                    const nombreMesSolicitud = meses[mesSolicitud];

                    if (!conteoPorMes[nombreMesSolicitud]) {
                        conteoPorMes[nombreMesSolicitud] = 1;
                    } else {
                        conteoPorMes[nombreMesSolicitud] += 1;
                    }
                }
            }

            const dataAnual = meses.map(mes => ({
                mes,
                count: conteoPorMes[mes] || 0
            }));

            const dataBimestral = unoTransformarABimestral(dataAnual);
            const dataTrimestral = unoTransformarATrimestral(dataAnual);

            return {
                dataAnual: dataAnual,
                dataBimestral: dataBimestral,
                dataTrimestral: dataTrimestral
            }
        }
        
    }
// -----------hasta aquí-----------

// -----------Funciones para generar el Report PDF GES-----------

    async generarInforme(solicitudes, anio = 2024, token, role) {
        // Estructura del PDF

        const userService = new UserService(token);
        const solicitudService = new SolicitudService(token);

        try {
        const pdf = {};

        // Prestaciones totales, completadas, vencidas
        const dataPrestacionesTotales = this.unoDataUltimoAnioGes(solicitudes, anio);
        const dataPrestacionesCompletadas = this.dosDataUltimoAnioGes(solicitudes, anio);
        const dataPrestacionesVencidas = this.tresDataUltimoAnioGes(solicitudes, anio);

        pdf["anioConsiderado"] = anio;
        pdf["prestacionesTotales"] = (dataPrestacionesTotales.dataAnual).reduce((total, item) => total + item.count, 0);
        pdf["prestacionesCompletadas"] = (dataPrestacionesCompletadas.dataAnual).reduce((total, item) => total + item.count, 0);
        pdf["prestacionesVencidas"] = (dataPrestacionesVencidas.dataAnual).reduce((total, item) => total + item.count, 0);

        pdf["meses"] = {}; // Inicializa el objeto `meses`

        // Reporte de cada mes
        const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
        meses.forEach((mes, index) => {
            pdf["meses"][mes] = {
                "completadas": dataPrestacionesCompletadas.dataAnual[index].count,
                "vencidas": dataPrestacionesVencidas.dataAnual[index].count,
                "total": dataPrestacionesTotales.dataAnual[index].count
            }
        });
        const medicos = (await userService.getMedicos()).data;

        // Iteramos sobre cada medico

        /*
        for (const medico of medicos) {
            // Obtenemos las solicitudes del medico
            const listaPacientes = medico.pacientesAsignados; // un array []
            const solicitudesMedico = (await solicitudService.getSolicitudesPacientesAsignados(medico.rut, listaPacientes)).data;

            const dataPrestacionesTotalesMedico = this.unoDataUltimoAnioGes(solicitudesMedico, anio);
            const dataPrestacionesCompletadasMedico = this.dosDataUltimoAnioGes(solicitudesMedico, anio);
            const dataPrestacionesVencidasMedico = this.tresDataUltimoAnioGes(solicitudesMedico, anio);

            //podría generar error el uso de espacios y caracteres
            pdf[medico.nombres] = {
                
            }


        }
        */

        // Obtener la data para cada médico. 
        console.log(pdf);

        } catch (error) {
            console.log(error);
        }
        


        
    }

// -----------hasta aquí-----------


}

export default FuncionesGraficas;