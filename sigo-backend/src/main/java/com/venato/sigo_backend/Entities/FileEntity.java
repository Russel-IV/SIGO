package com.venato.sigo_backend.Entities;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(value = "Files")
@Data
public class FileEntity {
    @Id
    private String id;
    private String filename;
    private String fileType;
    private String solicitudId;
    private byte[] file;

}
