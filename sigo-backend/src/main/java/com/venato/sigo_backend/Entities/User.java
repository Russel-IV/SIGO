package com.venato.sigo_backend.Entities;

import java.util.Collection;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "Users")
public class User implements UserDetails {

    @Id
    private String id;

    @Indexed(unique = true)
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

    @NotBlank(message = "Role is mandatory")
    private Role role;

    // lista de id de pacientes asignados
    private List<String> pacientesAsignados; 


    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
      return List.of(new SimpleGrantedAuthority((role.name())));
    }
    @Override
    public boolean isAccountNonExpired() {
       return true;
    }
    @Override
    public boolean isAccountNonLocked() {
       return true;
    }
    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }
    @Override
    public boolean isEnabled() {
        return true;
    }

}