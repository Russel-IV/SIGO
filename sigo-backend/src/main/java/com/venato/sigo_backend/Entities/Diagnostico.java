package com.venato.sigo_backend.Entities;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import com.fasterxml.jackson.annotation.JsonGetter;

import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class Diagnostico {

    @Pattern(regexp = "[CD]\\d{2,3}", message = "El código CIE-10 debe tener el formato correcto")
    private String cie10;

    private LocalDate fecha;

    @JsonGetter("fecha")
    public String getFormattedFecha() {
        if (this.fecha != null) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            return this.fecha.format(formatter);
        }
        return null;
    }
}
