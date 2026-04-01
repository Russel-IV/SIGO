package com.venato.sigo_backend.Auth;

import java.util.List;

import com.venato.sigo_backend.Entities.Role;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    @NotBlank(message = "Username is mandatory")
    private String username;

    @NotBlank(message = "Password is mandatory")
    private String password;

    @NotBlank(message = "El campo 'rut' no puede estar vacío")
    @Pattern(regexp = "^\\d{7,8}-[\\dkK]$", message = "El RUT no es válido")
    private String rut;

    @NotBlank(message = "Nombres is mandatory")
    private String nombres;

    @NotBlank(message = "Apellidos is mandatory")
    private String apellidos;

    @NotBlank(message = "Correo is mandatory")
    @Email(message = "El campo 'correo' debe ser un correo electrónico válido")
    private String correo;

    @NotBlank(message = "Telefono is mandatory")
    private String telefono;
    
    List<String> pacientesAsignados; 
    
    Role role;
}