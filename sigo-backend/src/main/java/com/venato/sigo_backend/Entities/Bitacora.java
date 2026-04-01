package com.venato.sigo_backend.Entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonGetter;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "Bitacoras") 
public class Bitacora {

    @Id
    private String id;

    private String rutPaciente; // Referencia al paciente

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm")
    private LocalDateTime fecha;

    private String observacion; // Observaciones

    private List<String> panas;

    private List<String> sintomas;

    @JsonGetter("fecha")
    public String getFormattedFecha() {
        if (this.fecha == null) {
            return null; // or return a default value or handle accordingly
        }
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy hh:mm a");
        return this.fecha.format(formatter);
    }
}

