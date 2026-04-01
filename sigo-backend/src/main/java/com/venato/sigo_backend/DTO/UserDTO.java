package com.venato.sigo_backend.DTO;

import java.util.List;

import org.springframework.data.annotation.Id;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    @Id
    private String id;

    private String username;
    private String nombres;
    private String apellidos;
    private String rut;
    private String correo;
    private String telefono;
    private String role;
    private List<String> pacientesAsignados; 
}