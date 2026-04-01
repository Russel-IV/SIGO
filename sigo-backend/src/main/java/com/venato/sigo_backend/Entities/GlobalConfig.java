package com.venato.sigo_backend.Entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "globalConfig")
public class GlobalConfig {

    @Id
    private String id;
    private String rutaEndpoint;
    private String rutaNombre;
    private String rutaFechaNacimiento;
    private String rutaSexo;
    private String rutaCorreo;
    private String rutaTelefono;
    private String masculinoEqv;
    private String femeninoEqv;
    private String formatoFecha;
    private String tipoAutenticacion;
    private String apiKey;
    private String usuario;
    private String contrasena;

}
