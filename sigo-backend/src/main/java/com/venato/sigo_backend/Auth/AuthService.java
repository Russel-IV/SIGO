package com.venato.sigo_backend.Auth;

import java.util.ArrayList;
import java.util.Optional;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.venato.sigo_backend.DTO.UserDTO;
import com.venato.sigo_backend.Entities.User;
import com.venato.sigo_backend.Jwt.JwtService;
import com.venato.sigo_backend.Repositories.UserRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));
        User user=userRepository.findByUsername(request.getUsername()).orElseThrow();
        String token=jwtService.getToken(user);

        UserDTO userDTO = UserDTO.builder()
        .id(user.getId())
        .username(user.getUsername())
        .nombres(user.getNombres())
        .apellidos(user.getApellidos())
        .rut(user.getRut())
        .correo(user.getCorreo())
        .telefono(user.getTelefono())
        .pacientesAsignados(user.getPacientesAsignados())
        .role(user.getRole().name())
        .build();


        return AuthResponse.builder()
            .user(userDTO)
            .token(token)
            .build();

    }

    public User register(@Valid RegisterRequest request) {

        // Verificar si el nombre de usuario ya existe
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("El nombre de usuario ya está en uso");
        }

        Optional<User> userRut = userRepository.findByRut(request.getRut());

        if (userRut.isPresent()) {
            throw new RuntimeException("El RUT ya está en uso");
            
        }

        User user = User.builder()
            .username(request.getUsername())
            .password(passwordEncoder.encode( request.getPassword()))
            .rut(request.getRut())
            .nombres(request.getNombres())
            .apellidos(request.getApellidos())
            .correo(request.getCorreo())
            .telefono(request.getTelefono())
            .pacientesAsignados(new ArrayList<>() )
            .role(request.getRole())
            .build();

        userRepository.save(user);

        return user;
    }

}