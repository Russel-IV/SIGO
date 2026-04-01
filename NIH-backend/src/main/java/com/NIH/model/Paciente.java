package com.NIH.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;


@Document(value = "Pacientes")
@Data
public class Paciente {
    @Id
    private String id; //Id de MongoDB
    private String rut;
    private String nombreCompleto;
    private String fechaNacimiento;
    private String sexo;
    private String correo;
    private String telefonoContacto;

    //Agregar otros campos?
}
