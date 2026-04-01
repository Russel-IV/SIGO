package com.venato.sigo_backend.Entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;


@Data
@Document(collection = "TasasMortalidad") 
public class IndiceCriticidad {
    
    @Id
    private String id;

    @NotBlank(message = "El campo 'Cie10' no puede estar vacío")
    private String cie10;  // Codigo CIE-10 del cancer (e.g. 'C00', 'C34')

    @NotNull(message = "El campo 'est' no puede ser nulo, si 0")
    private String est;  // Tasa de mortalidad estandarizada

    @NotNull(message = "El campo 'norm' no puede ser nulo, si 0")
    private String norm;  // Tasa de mortalidad estandarizada luego de ser normalizada con el mayor valor de las tasas estandarizadas
}
