package com.venato.sigo_backend.Entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "labConfig")
public class LabConfig {

    @Id
    private String id;
    private String rutaEndpoint;
    private String rutaExamenes;
    private String identificadorID;
    private String enlaceDescarga;

}
