package com.venato.sigo_backend.Controllers;

import java.util.List;
import java.util.Map;
import java.util.Optional;
    
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.venato.sigo_backend.DTO.UserDTO;
import com.venato.sigo_backend.Entities.Paciente;
import com.venato.sigo_backend.Entities.User;
import com.venato.sigo_backend.Exceptions.NotFoundException;
import com.venato.sigo_backend.Services.PacienteService;
import com.venato.sigo_backend.Services.UserService;

import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final PacienteService pacienteService;
    
    @GetMapping("/{username}")
    public ResponseEntity<UserDTO> findByUsername(@PathVariable String username) {
        Optional<UserDTO> userOptional = userService.findByUsername(username);

        if (userOptional.isPresent()) {
            return new ResponseEntity<>(userOptional.get(), HttpStatus.OK);
        } else {
            throw new NotFoundException("Usuario no encontrado."); // Lanza excepción
        }
    }

    @GetMapping
    public ResponseEntity<List<UserDTO>> findAll() {
        List<UserDTO> users = userService.findAll();
        return new ResponseEntity<>(users, HttpStatus.OK);
    }

    @GetMapping("/medicos")
    public ResponseEntity<List<UserDTO>> findAllMedicos() {
        List<UserDTO> users = userService.findMedicos();
        return new ResponseEntity<>(users, HttpStatus.OK);
    }

    @PostMapping("/{rutUser}/{rutPaciente}")
    public ResponseEntity<UserDTO> asignarPaciente(@PathVariable String rutUser, @PathVariable String rutPaciente) {

        Optional<UserDTO> existingUser = userService.findByRut(rutUser);

        if (!existingUser.isPresent()) {
            throw new NotFoundException("El Usuario con RUT " + rutUser + " no fue encontrado."); // Lanza excepción
        }

        Paciente existingPaciente = pacienteService.findByRut(rutPaciente);

        if (existingPaciente == null) {
            throw new NotFoundException("El paciente con RUT " + rutPaciente + " no fue encontrado.");
        }

        if (existingUser.get().getPacientesAsignados().contains(rutPaciente)) {
            throw new IllegalArgumentException("El paciente ya está asignado a este usuario.");
        }

        User user = userService.asignarPaciente(rutUser, rutPaciente);
        return ResponseEntity.ok(userService.convertToDTO(user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<String> updateById(@PathVariable String id, @RequestBody Map<String, Object> updates) {
        User existingUser = userService.findById(id);

        if (existingUser == null) {
            throw new NotFoundException("Usuario no encontrado."); // Lanza excepción
        }

        userService.updateById(id, updates);
        return new ResponseEntity<>("Usuario actualizado exitosamente.", HttpStatus.OK);
    }

    @PutMapping("/{userId}/{newPassword}")
    public ResponseEntity<String> updatePassword(@PathVariable String userId, @PathVariable String newPassword) {
        User existingUser = userService.findById(userId);

        if (existingUser == null) {
            throw new NotFoundException("Usuario no encontrado."); // Lanza excepción
        }

        userService.updatePassword(userId, newPassword);
        return new ResponseEntity<>("Contraseña actualizada exitosamente.", HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteById(@PathVariable String id) {
        User existingUser = userService.findById(id);

        if (existingUser == null) {
            throw new NotFoundException("Usuario no encontrado."); // Lanza excepción
        }

        userService.deleteById(id);
        return new ResponseEntity<>("Usuario eliminado exitosamente.", HttpStatus.OK);
    }

    
}
