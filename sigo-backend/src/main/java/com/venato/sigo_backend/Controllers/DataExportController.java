package com.venato.sigo_backend.Controllers;

import java.io.IOException;
import java.io.PrintWriter;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Image;
import com.itextpdf.layout.borders.Border;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.io.font.constants.StandardFonts;
import com.itextpdf.io.image.ImageData;
import com.itextpdf.io.image.ImageDataFactory;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.property.TextAlignment;
import com.itextpdf.layout.property.UnitValue;
import com.itextpdf.layout.Document;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.colors.ColorConstants;
import com.venato.sigo_backend.Entities.Paciente;
import com.venato.sigo_backend.Entities.Solicitud;
import com.venato.sigo_backend.Entities.Ticket;
import com.venato.sigo_backend.Services.MesEstadisticasDTO;
import com.venato.sigo_backend.Services.PacienteService;
import com.venato.sigo_backend.Services.SolicitudService;
import com.venato.sigo_backend.Services.TicketService;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/export")
@RequiredArgsConstructor
public class DataExportController {

    private final PacienteService pacienteService;
    private final TicketService ticketService;
    private final SolicitudService solicitudService;

    // Exportar pacientes en formato CSV
    @GetMapping("/pacientes/csv")
    public void exportPacientesCSV(HttpServletResponse response) throws IOException {
        // Establecer los encabezados de la respuesta
        response.setContentType("text/csv");
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=pacientes.csv");

        // Obtener los datos de los pacientes
        List<Paciente> pacientes = pacienteService.findAll();

        // Usar PrintWriter para escribir el archivo CSV
        PrintWriter writer = response.getWriter();
        writer.write("RUT,Nombres,Apellidos,FechaNacimiento,Sexo,Telefono,Estado,Diagnosticos\n");

        // Escribir los datos de cada paciente en formato CSV
        for (Paciente paciente : pacientes) {
            writer.write(paciente.getRut() + "," + paciente.getNombres() + "," + paciente.getApellidos() + ","
                    + paciente.getFechaNacimiento().toString() + "," + (paciente.getSexo() == 0 ? "Hombre" : "Mujer")
                    + ","
                    + String.join(";", String.valueOf(paciente.getTelefono())) + ","
                    + (paciente.getEstado() == 0 ? "Vivo" : "Fallecido") + "," +
                    String.join(";", String.valueOf(paciente.getDiagnosticos())) + "\n");
        }
        writer.flush();
        writer.close();
    }

    // Exportar Tickets en formato CSV
    @GetMapping("/tickets/csv/{DateStart}/{DateEnd}")
    public void exportTicketsCSV(@PathVariable LocalDate DateStart, @PathVariable LocalDate DateEnd, HttpServletResponse response) throws IOException {
        // Verificar si la fecha de inicio es mayor que la fecha de término
        if (DateStart.isAfter(DateEnd)) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST); // Establecer el código de estado HTTP 400
            response.getWriter().write("Error: La fecha de inicio no puede ser mayor que la fecha de término.");
            return; // Salir del método si hay un error
        }
        // Establecer los encabezados de la respuesta
        response.setContentType("text/csv");
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=tickets.csv");

        // Obtener los datos de los tickets
        List<Ticket> tickets = ticketService.findTicketsByDate(DateStart, DateEnd);

        // Usar PrintWriter para escribir el archivo CSV
        PrintWriter writer = response.getWriter();
        writer.write(
                "RUT Paciente,#Solicitudes,Estado,Unidad,Fecha Presentacion,Tratante,ECOG,Respuesta,Participantes\n");

        // Escribir los datos de cada ticket en formato CSV
        for (Ticket ticket : tickets) {
            // Convertir listas a cadenas de texto
            int solicitudes = ticket.getSolicitudes().size();
            String participantes = escapeCsv(String.join(",", ticket.getParticipantes()));
            String estado = ticket.getEstado() == 0 ? "Pendiente" : "Completado";

            // Formatear la fecha de presentación
            String fechaPresentacion = ticket.getFormattedfechaPresentacion().toString();

            writer.write(ticket.getRutPaciente() + "," + solicitudes + "," + estado + ","
                    + ticket.getUnidad().replace(",", "") + "," + fechaPresentacion + "," + ticket.getNombreTratante() + ","
                    + ticket.getEcog()
                    + "," + escapeCsv(ticket.getRespuesta()) + "," + participantes + "\n");
        }

        writer.flush();
        writer.close();
    }

    // Exportar Solicitudes en formato CSV
    @GetMapping("/solicitudes/csv/{DateStart}/{DateEnd}")
    public void exportSolicitudesCSV(@PathVariable LocalDate DateStart, @PathVariable LocalDate DateEnd, HttpServletResponse response) throws IOException {
        // Verificar si la fecha de inicio es mayor que la fecha de término
        if (DateStart.isAfter(DateEnd)) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST); // Establecer el código de estado HTTP 400
            response.getWriter().write("Error: La fecha de inicio no puede ser mayor que la fecha de término.");
            return; // Salir del método si hay un error
        }
        
        // Establecer los encabezados de la respuesta
        response.setContentType("text/csv");
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=solicitudes.csv");

        // Obtener los datos de las solicitudes
        List<Solicitud> solicitudes = solicitudService.findSolicitudesByDate(DateStart, DateEnd);

        // Usar PrintWriter para escribir el archivo CSV
        PrintWriter writer = response.getWriter();
        writer.write(
                "RUT Paciente,Especialidad,Tipo,Etapa,Fecha Solicitud,Fecha Actualizacion,Estado,Observaciones,Comentarios,Ambulatorio\n");

        // Escribir los datos de cada solicitud en formato CSV
        for (Solicitud solicitud : solicitudes) {
            String estado = "";
            switch (solicitud.getEstado()) {
                case 0:
                    estado = "Pendiente";
                    break;
                case 1:
                    estado = "En Proceso";
                    break;
                case 2:
                    estado = "Completada";
                    break;
                default:
                    estado = "Pendiente";
                    break;
            }

            // Formatear las fechas
            String fechaSolicitud = solicitud.getFechaSolicitud().format(DateTimeFormatter.ISO_DATE);
            String fechaActualizacion = solicitud.getFechaActualizacion().format(DateTimeFormatter.ISO_DATE);

            // Escapar comillas duplicándolas
            String especialidad = escapeCsv(solicitud.getEspecialidad());
            String tipo = escapeCsv(solicitud.getTipo());
            String etapa = escapeCsv(solicitud.getEtapa());
            String observaciones = escapeCsv(solicitud.getObservaciones());
            String comentarios = escapeCsv(solicitud.getComentarios());
            String ambulatorio = solicitud.getEstado() == 0 ? "No" : "Si";

            // Escribir los valores en el CSV
            writer.write(solicitud.getRutPaciente() + ","
                    + especialidad + "," + tipo + ","
                    + etapa + "," + fechaSolicitud + "," + fechaActualizacion + ","
                    + estado + ","
                    + observaciones + ","
                    + comentarios + ","
                    + ambulatorio + "\n");
        }

        writer.flush();
        writer.close();
    }

    // Método para escapar comillas y comas en el CSV
    private String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        // Escapa las comillas dobles duplicándolas
        value = value.replace("\"", "\"\"");
        // Envolver el valor entre comillas dobles
        return value.contains(",") ? "\"" + value + "\"" : value;
    }

    @PostMapping("/acta-comite/{ticketId}")
    public void generarActaComite(@PathVariable String ticketId, HttpServletResponse response)
            throws IOException {

        // Obtén el ticket usando el ticketId
        Ticket ticket = ticketService.findById(ticketId);
        if (ticket == null) {
            response.setStatus(HttpServletResponse.SC_NOT_FOUND);
            return;
        }

        // Configuración de la respuesta HTTP para PDF
        response.setContentType("application/pdf");
        response.setHeader("Content-Disposition", "attachment; filename=acta_comite.pdf");

        // Crear el escritor y el documento PDF
        PdfWriter writer = new PdfWriter(response.getOutputStream());
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        // Fuentes
        PdfFont boldFont = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD);

        // Título
        Paragraph title = new Paragraph("Acta de Comité Oncológico")
                .setFont(boldFont)
                .setFontSize(18)
                .setTextAlignment(TextAlignment.CENTER);
        document.add(title);

        // Nombre Hospital
        Paragraph hospitalParagraph = new Paragraph("Hospital Dr. Gustavo Fricke")
                .setFontSize(12)
                .setTextAlignment(TextAlignment.CENTER);
        document.add(hospitalParagraph);

        // Obtener la fecha actual
        LocalDate fechaActual = LocalDate.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        // Obtener la hora actual
        LocalTime horaActual = LocalTime.now();
        DateTimeFormatter timeFormatter12Hour = DateTimeFormatter.ofPattern("hh:mm a");

        // Fecha y lugar
        document.add(new Paragraph("Fecha: " + fechaActual.format(formatter)).setFontSize(12));
        document.add(new Paragraph("Hora: " + horaActual.format(timeFormatter12Hour)).setFontSize(12));
        // document.add(new Paragraph("Lugar: [Lugar de la reunión]").setFontSize(12).setMarginBottom(20));

        // Obtener info del paciente
        Paciente paciente = pacienteService.findByRut(ticket.getRutPaciente());

        // Información del paciente
        document.add(new Paragraph("Información paciente:").setFont(boldFont).setFontSize(12));
        Table tablePaciente = new Table(new float[] { 1, 2, 2 });
        tablePaciente.setWidth(UnitValue.createPercentValue(100));
        tablePaciente.addCell(
                new Cell().add(new Paragraph("Nombre: " + paciente.getNombres() + " " + paciente.getApellidos())
                        .setFont(boldFont).setFontSize(12)));
        tablePaciente
                .addCell(new Cell().add(new Paragraph("RUT: " + paciente.getRut()).setFont(boldFont).setFontSize(12)));
        tablePaciente.addCell(new Cell().add(
                new Paragraph("Fecha nacimiento: " + paciente.getFormattedFechaNacimiento()).setFont(boldFont).setFontSize(12)))
                .setMarginBottom(10);
        document.add(tablePaciente);

        // Agregar detalles del ticket en formato de tabla
        document.add(new Paragraph("Detalles Ticket:").setFont(boldFont).setFontSize(12));

        Table tableDetallesTicket = new Table(new float[] { 1, 2 }); // 2 columnas: Etiqueta y valor
        tableDetallesTicket.setWidth(UnitValue.createPercentValue(100));

        // Añadir filas con los detalles del ticket
        tableDetallesTicket.addCell(new Cell().add(new Paragraph("Unidad:").setFont(boldFont)));
        tableDetallesTicket.addCell(new Cell().add(new Paragraph(ticket.getUnidad())));

        tableDetallesTicket.addCell(new Cell().add(new Paragraph("Fecha de Presentación:").setFont(boldFont)));
        tableDetallesTicket.addCell(new Cell().add(new Paragraph(ticket.getFormattedfechaPresentacion().toString())));

        tableDetallesTicket.addCell(new Cell().add(new Paragraph("Tratante:").setFont(boldFont)));
        tableDetallesTicket.addCell(new Cell().add(new Paragraph(ticket.getNombreTratante())));

        tableDetallesTicket.addCell(new Cell().add(new Paragraph("Estado del Comité:").setFont(boldFont)));
        tableDetallesTicket
                .addCell(new Cell().add(new Paragraph(ticket.getEstado() == 0 ? "Pendiente" : "Completado")));

        tableDetallesTicket.addCell(new Cell().add(new Paragraph("Respuesta del Comité:").setFont(boldFont)));
        tableDetallesTicket.addCell(new Cell().add(new Paragraph(ticket.getRespuesta())));

        // Añadir la tabla al documento
        document.add(tableDetallesTicket);

        // Agregar participantes en formato de tabla
        document.add(new Paragraph("Médicos Participantes:").setFont(boldFont).setFontSize(12));

        Table tableParticipantes = new Table(1); // 1 columna para los nombres de los participantes
        tableParticipantes.setWidth(UnitValue.createPercentValue(100));

        // Agregar un nombre por fila
        if (!ticket.getParticipantes().isEmpty()) {
            for (String participante : ticket.getParticipantes()) {
                tableParticipantes.addCell(new Cell().add(new Paragraph(participante).setFontSize(12)));
            }
        } else {
            // En caso de que no haya participantes
            tableParticipantes.addCell(new Cell().add(new Paragraph("No hay participantes registrados.").setItalic().setFontSize(12)));
        }
        // Añadir la tabla de participantes al documento
        document.add(tableParticipantes);

        // Obtener las solicitudes asociadas al ticket
        List<Solicitud> solicitudes = solicitudService.findByTicketId(ticket.getId());

        if (!solicitudes.isEmpty()) {
            // Añadir un título para las solicitudes
            document.add(new Paragraph("Solicitudes Asociadas:").setFont(boldFont).setFontSize(12).setMarginTop(20));

            // Crear una tabla para mostrar las solicitudes, si prefieres usar una tabla
            Table tableSolicitudes = new Table(new float[] { 1, 2, 2, 1, 2 });
            tableSolicitudes.setWidth(UnitValue.createPercentValue(100));

            // Añadir encabezados de la tabla
            tableSolicitudes.addCell(new Cell().add(new Paragraph("ID Solicitud").setFont(boldFont)));
            tableSolicitudes.addCell(new Cell().add(new Paragraph("Especialidad").setFont(boldFont)));
            tableSolicitudes.addCell(new Cell().add(new Paragraph("Tipo").setFont(boldFont)));
            tableSolicitudes.addCell(new Cell().add(new Paragraph("Estado").setFont(boldFont)));
            tableSolicitudes.addCell(new Cell().add(new Paragraph("Fecha Solicitud").setFont(boldFont)));

            // Iterar sobre la lista de solicitudes y agregar filas a la tabla
            for (Solicitud solicitud : solicitudes) {
                tableSolicitudes.addCell(new Cell().add(new Paragraph(String.valueOf(solicitud.getId()))));
                tableSolicitudes.addCell(new Cell().add(new Paragraph(solicitud.getEspecialidad())));
                tableSolicitudes.addCell(new Cell().add(new Paragraph(solicitud.getTipo())));
                tableSolicitudes.addCell(new Cell().add(new Paragraph(getEstadoSolicitud(solicitud.getEstado()))));
                tableSolicitudes.addCell(new Cell().add(new Paragraph(solicitud.getFormattedfechaSolicitud().toString())));
            }

            // Añadir la tabla al documento
            document.add(tableSolicitudes);
        } else {
            // En caso de que no haya solicitudes asociadas
            document.add(new Paragraph("No hay solicitudes asociadas a este ticket.").setItalic().setFontSize(12));
        }

        // Cerrar el documento
        document.close();
    }


    @GetMapping("/estadisticas-pdf")
    public void downloadGesReport(@RequestParam int year, HttpServletResponse response) throws IOException {
        response.setContentType("application/pdf");
        response.setHeader("Content-Disposition", "attachment; filename=estadisticasGES.pdf");
    
        // Obtener estadísticas
        Map<String, Object> estadisticas = solicitudService.getGesStatsForYear(year);
        Map<String, Integer> annualStats = safeCastMap(estadisticas.get("annual"), String.class, Integer.class);
        Map<String, MesEstadisticasDTO> monthlyStats = safeCastMap(estadisticas.get("monthly"), String.class, MesEstadisticasDTO.class);
    
        PdfWriter writer = new PdfWriter(response.getOutputStream());
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc, PageSize.A4);
    
        // Márgenes y fuentes
        document.setMargins(30, 30, 30, 30);
        PdfFont boldFont = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD);
        PdfFont regularFont = PdfFontFactory.createFont(StandardFonts.HELVETICA);


        // Cargar la imagen del logo para el pie de página
        ImageData imageData = ImageDataFactory.create(getClass().getResource("/static/images/logo.png"));
        Image logo = new Image(imageData);
        logo.setWidth(UnitValue.createPercentValue(10)); // Ajustar tamaño al 10% del ancho de la página (ajusta según necesidad)
    
        // Encabezado con logo y título
        Paragraph header = new Paragraph("Hospital Oncológico - Reporte de Estadísticas GES")
                .setFont(boldFont)
                .setFontSize(20)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(10);
        document.add(header);
    
        Paragraph subtitle = new Paragraph("Año de análisis: " + year)
                .setFont(boldFont)
                .setFontSize(12)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(subtitle);
    
        // Tabla de resumen anual
        Table resumenTable = new Table(new float[]{4, 2}); // Configurar ancho de columnas
        resumenTable.setWidth(UnitValue.createPercentValue(100)); // Ancho completo
        resumenTable.addHeaderCell(new Cell(1, 2).add(new Paragraph("Resumen de Prestaciones Anuales").setFont(boldFont)).setTextAlignment(TextAlignment.CENTER).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        addCellWithStyle(resumenTable, "Prestaciones Totales", String.valueOf(annualStats.get("total")), boldFont, regularFont);
        addCellWithStyle(resumenTable, "Prestaciones Completadas", String.valueOf(annualStats.get("completed")), boldFont, regularFont);
        addCellWithStyle(resumenTable, "Prestaciones Pendientes", String.valueOf(annualStats.get("pendiente")), boldFont, regularFont);
        addCellWithStyle(resumenTable, "Prestaciones Vencidas", String.valueOf(annualStats.get("expired")), boldFont, regularFont);
        document.add(resumenTable);
    
        // Título de estadísticas mensuales
        Paragraph mesesTitle = new Paragraph("Estadísticas Mensuales")
                .setFont(boldFont)
                .setFontSize(14)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginTop(20)
                .setMarginBottom(10);
        document.add(mesesTitle);
    
        // Tabla de estadísticas mensuales
        Table mesesTable = new Table(new float[]{3, 2, 2, 2, 2});
        mesesTable.setWidth(UnitValue.createPercentValue(100));
        mesesTable.addHeaderCell(new Cell().add(new Paragraph("Mes")).setFont(boldFont).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        mesesTable.addHeaderCell(new Cell().add(new Paragraph("Completadas")).setFont(boldFont).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        mesesTable.addHeaderCell(new Cell().add(new Paragraph("Pendientes")).setFont(boldFont).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        mesesTable.addHeaderCell(new Cell().add(new Paragraph("Vencidas")).setFont(boldFont).setBackgroundColor(ColorConstants.LIGHT_GRAY));
        mesesTable.addHeaderCell(new Cell().add(new Paragraph("Total")).setFont(boldFont).setBackgroundColor(ColorConstants.LIGHT_GRAY));
    
        List<String> orderedMonths = Arrays.asList("enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre");
    
        for (String mes : orderedMonths) {
            MesEstadisticasDTO datosMes = monthlyStats.getOrDefault(mes, new MesEstadisticasDTO());
            mesesTable.addCell(new Cell().add(new Paragraph(mes).setFont(regularFont)));
            mesesTable.addCell(new Cell().add(new Paragraph(String.valueOf(datosMes.getCompleted())).setFont(regularFont)));
            mesesTable.addCell(new Cell().add(new Paragraph(String.valueOf(datosMes.getPendiente())).setFont(regularFont)));
            mesesTable.addCell(new Cell().add(new Paragraph(String.valueOf(datosMes.getExpired())).setFont(regularFont)));
            mesesTable.addCell(new Cell().add(new Paragraph(String.valueOf(datosMes.getTotal())).setFont(regularFont)));
        }
        document.add(mesesTable);

        // Crear el pie de página con una tabla
        Table footerTable = new Table(2);
        footerTable.setWidth(UnitValue.createPercentValue(100)); // Ocupa el 100% del ancho de la página

        // Columna 1: Logo
        Cell logoCell = new Cell();
        logoCell.add(logo);
        logoCell.setBorder(Border.NO_BORDER); // Sin borde para el pie de página
        footerTable.addCell(logoCell);

        // Columna 2: Texto con la fecha de generación
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        String formattedDate = LocalDate.now().format(formatter);
        Paragraph footerText = new Paragraph("Reporte generado el: " + formattedDate)
                .setFont(regularFont)
                .setFontSize(10)
                .setTextAlignment(TextAlignment.RIGHT);

        Cell textCell = new Cell();
        textCell.add(footerText);
        textCell.setBorder(Border.NO_BORDER);
        textCell.setTextAlignment(TextAlignment.RIGHT);
        footerTable.addCell(textCell);
        
        document.add(footerTable);

        document.close();
    }
    
    // Método auxiliar para crear celdas con estilos
    private void addCellWithStyle(Table table, String title, String value, PdfFont boldFont, PdfFont regularFont) {
        table.addCell(new Cell().add(new Paragraph(title).setFont(boldFont)));
        table.addCell(new Cell().add(new Paragraph(value).setFont(regularFont)));
    }


    private <K, V> Map<K, V> safeCastMap(Object obj, Class<K> keyClass, Class<V> valueClass) {
        if (obj instanceof Map<?, ?>) {
            Map<?, ?> rawMap = (Map<?, ?>) obj;
            Map<K, V> safeMap = new HashMap<>();

            for (Map.Entry<?, ?> entry : rawMap.entrySet()) {
                Object rawKey = entry.getKey();
                Object rawValue = entry.getValue();

                if (keyClass.isInstance(rawKey) && valueClass.isInstance(rawValue)) {
                    safeMap.put(keyClass.cast(rawKey), valueClass.cast(rawValue));
                }
            }
            return safeMap;
        }
        return new HashMap<>();
    }




    private String getEstadoSolicitud(int estado) {
        switch (estado) {
            case 0:
                return "Pendiente";
            case 1:
                return "En proceso";
            case 2:
                return "Completada";
            default:
                return "Pendiente";
        }
    }

}
