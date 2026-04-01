package com.venato.sigo_backend.Entities;


import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonGetter;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;


@Document(collection = "Pacientes")
@Data
public class Paciente {

    @Id
    private String id;
    
    @NotBlank(message = "El campo 'rut' no puede estar vacío")
    @Pattern(regexp = "^\\d{7,8}-[\\dkK]$", message = "El RUT no es válido")
    private String rut;

    @NotNull(message = "El campo 'fechaIngreso' no puede ser nulo")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate fechaIngreso;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate fechaLimite;

    @NotNull(message = "El campo 'estado' no puede ser nulo")
    @Min(value = 0, message = "El estado solo puede ser 0 (con vida) o 1 (fallecido)")
    @Max(value = 1, message = "El estado solo puede ser 0 (con vida) o 1 (fallecido)")
    private Integer estado;

    @NotBlank(message = "El campo 'nombres' no puede estar vacío")
    private String nombres;
    
    @NotBlank(message = "El campo 'apellidos' no puede estar vacío")
    private String apellidos;

    //@NotNull(message = "El campo 'fechaNacimiento' no puede ser nulo")
    @Past(message = "La fecha de nacimiento debe ser en el pasado")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate fechaNacimiento;

    //@NotNull(message = "El campo 'fechaDefuncion' no puede ser nulo")
    @Past(message = "La fecha de defuncion debe ser en el pasado")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate fechaDefuncion;

    @NotNull(message = "El campo 'sexo' no puede ser nulo")
    @Min(value = 0, message = "El sexo debe ser 0 (hombre) o 1 (mujer)")
    @Max(value = 1, message = "El sexo debe ser 0 (hombre) o 1 (mujer)")
    private Integer sexo; 

    @NotNull(message = "El campo 'telefono' no puede ser nulo")
    private String telefono; // Lista de números de teléfono

    @NotBlank(message = "El campo 'correo' no puede estar vacío")
    @Email(message = "El campo 'correo' debe ser un correo electrónico válido")
    private String correo;

    private List<Diagnostico> diagnosticos;

    private List<String> tickets;

    private List<String> solicitudes;

    @NotNull(message = "El campo 'historia' no puede ser nulo")
    private List<@NotBlank(message = "Cada entrada en la historia no puede estar vacía") String> historia;

    @NotNull(message = "El campo 'etapa' no puede estar vacío")
    @Min(value = 0, message = "La etapa debe ser 0 (Tamizaje), 1 (Diagnóstico), 2 (Tratamiento) o 3 (Seguimiento)")
    @Max(value = 3, message = "La etapa debe ser 0 (Tamizaje), 1 (Diagnóstico), 2 (Tratamiento) o 3 (Seguimiento)")
    private Integer etapa; // 0: Tamizaje, 1: Diagnóstico, 2: Tratamiento, 3: Seguimiento

    private String ges;

    private List<@NotBlank(message = "Cada entrada en la bitacora no puede estar vacía") String> bitacora;
    private List<@NotBlank(message = "Cada entrada en la bitacora no puede estar vacía") String> calendar;
    
    // Getter personalizado para devolver la fecha en formato dd-MM-yyyy
    @JsonGetter("fechaNacimiento")
    public String getFormattedFechaNacimiento() {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        return this.fechaNacimiento.format(formatter);
    }
    @JsonGetter("fechaIngreso")
    public String getFormattedFechaIngreso() {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        return this.fechaIngreso.format(formatter);
    }

    @JsonGetter("fechaLimite")
    public String getFormattedFechaLimite() {
        if (this.fechaLimite != null) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            return this.fechaLimite.format(formatter);
        }
        return null; // o puedes devolver un valor por defecto, como ""
    }

    @JsonGetter("fechaDefuncion")
    public String getFormattedFechaDefuncion() {
        if (this.fechaDefuncion != null) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            return this.fechaDefuncion.format(formatter);
        }
        return null; // o puedes devolver un valor por defecto, como ""
    }

}
