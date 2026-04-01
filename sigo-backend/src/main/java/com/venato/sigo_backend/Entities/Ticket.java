package com.venato.sigo_backend.Entities;

import lombok.Data;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonGetter;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

@Document(collection = "Tickets")
@Data
public class Ticket {

    @Id
    private String id;

    @NotBlank(message = "El campo 'rutPaciente' no puede estar vacío")
    @Pattern(regexp = "^\\d{7,8}-[\\dkK]$", message = "El RUT no es válido")
    private String rutPaciente;

    private List<String> solicitudes; // Lista de IDs de solicitudes creadas a partir del comité

    @NotNull(message = "El campo 'estado' no puede ser nulo")
    @Min(value = 0, message = "El estado solo puede ser 0 (Pendiente) o 1 (Completado)")
    @Max(value = 1, message = "El estado solo puede ser 0 (Pendiente) o 1 (Completado)")
    private Integer estado;

    @NotBlank(message = "El campo 'unidad' no puede estar vacío")
    private String unidad; // Unidad oncológica a la que pertenece el ticket

    @NotNull(message = "El campo 'fechaPresentacion' no puede ser nulo")
    private LocalDate fechaPresentacion; // Fecha en la que se llevará a cabo el comité (YYYY-MM-DD)

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate fechaLimite;

    // Pendiente de definir: String o lista de objetos de médicos tratantes
    private String nombreTratante;
    private String rutTratante;

    // Pendiente de definir qué representa el campo "ecog"
    private int ecog;

    private String respuesta; // Conclusiones del comité sobre el tratamiento

    // Pendiente de definir: String o lista de participantes en el comité
    private List<String> participantes;


    @JsonGetter("fechaPresentacion")
    public String getFormattedfechaPresentacion() {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        return this.fechaPresentacion.format(formatter);
    }
    
    @JsonGetter("fechaLimite")
    public String getFormattedFechaLimite() {
        if (this.fechaLimite != null) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            return this.fechaLimite.format(formatter);
        }
        return null; // o puedes devolver un valor por defecto, como ""
    }
    
}