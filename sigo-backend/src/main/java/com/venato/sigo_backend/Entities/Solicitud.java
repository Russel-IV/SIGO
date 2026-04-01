package com.venato.sigo_backend.Entities;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import com.fasterxml.jackson.annotation.JsonGetter;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Document(collection = "Solicitudes")
@Data
public class Solicitud {

    @Id
    private String id;

    @NotBlank(message = "El campo 'rutPaciente' no puede estar vacío")
    @Pattern(regexp = "^\\d{7,8}-[\\dkK]$", message = "El RUT del paciente no es válido")
    private String rutPaciente;

    private String nombreTratante;
    private String rutTratante;

    private String ticketId; // Referencia al ticket donde se creó la solicitud

    private String especialidad;  // Unidad a la que pertenece la solicitud (e.g., 'Urología', 'Tiroides')

    @NotBlank(message = "El campo 'tipo' no puede estar vacío")
    private String tipo;  // Nombre de la solicitud (e.g., 'PAP', 'Biopsia')

    // Pendiente de definir: ¿Qué representa "etapa"? ¿Debe ser incluido o revisado?
    private String etapa;  

    @NotNull(message = "El campo 'fechaSolicitud' no puede ser nulo")
    private LocalDate fechaSolicitud;  // Fecha en la que se emitió la solicitud

    @NotNull(message = "El campo 'fechaActualizacion' no puede ser nulo")
    private LocalDate fechaActualizacion;  // Última fecha en la que se actualizó el estado de la solicitud

    private LocalDate fechaCompletado;

    private LocalDate fechaLimite;

    @NotNull(message = "El campo 'estado' no puede ser nulo")
    @Min(value = 0, message = "El estado solo puede ser 0 (pendiente), 1 (en proceso) y 2 (completada)")
    @Max(value = 3, message = "El estado solo puede ser 0 (pendiente), 1 (en proceso) y 2 (completada)")
    private int estado;  // 0: pendiente, 1: en proceso, 2: completada, 3: rechazada

    private String observaciones;  // Observaciones del médico al emitir la solicitud

    private String comentarios;  // Comentarios post emisión de la solicitud

    @NotNull(message = "El campo 'ambulatorio' no puede ser nulo")
    @Min(value = 0, message = "El campo ambulatorio solo puede ser 0 (no es ambulatorio) o 1 (sí lo es)")
    @Max(value = 1, message = "El campo ambulatorio solo puede ser 0 (no es ambulatorio) o 1 (sí lo es)")
    private int ambulatorio;  // 0: no es ambulatorio, 1: sí lo es

    @NotNull(message = "El campo 'ges' no puede ser nulo")
    @Min(value = 0, message = "El campo 'ges' debe ser 0 o mayor")
    private Integer ges; // 0 = no GES, 1 o más = casos GES reconocidos

    @JsonGetter("fechaSolicitud")
    public String getFormattedfechaSolicitud() {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        return this.fechaSolicitud.format(formatter);
    }

    @JsonGetter("fechaActualizacion")
    public String getFormattedfechaActualizacion() {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        return this.fechaActualizacion.format(formatter);
    }

    @JsonGetter("fechaCompletado")
    public String getFormattedfechaCompletado() {
        if (this.fechaCompletado != null ) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            return this.fechaCompletado.format(formatter);
        }
        return null; // o puedes devolver un valor por defecto, como ""
    }

    @JsonGetter("fechaLimite")
    public String getFormattedFechaLimite() {
        if (this.fechaLimite != null ) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            return this.fechaLimite.format(formatter);
        }
        return null; // o puedes devolver un valor por defecto, como ""
    }
}