package com.venato.sigo_backend.Controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.venato.sigo_backend.DTO.ApiResponse;
import com.venato.sigo_backend.Entities.Paciente;
import com.venato.sigo_backend.Exceptions.PacienteAlreadyExistsException;
import com.venato.sigo_backend.Services.PacienteService;

import jakarta.validation.Valid;

@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
@Validated
@RestController
@RequestMapping("/api/pacientes")
public class PacienteControllerPrueba {

    /*private final PacienteService pacienteService;

    // Crear nuevo paciente
    @PostMapping
    public ResponseEntity<ApiResponse> createPaciente(@Valid @RequestBody Paciente paciente) {
        try {
            // Verificar si el paciente ya existe
            Paciente existingPaciente = pacienteService.findByRut(paciente.getRut());
            if (existingPaciente != null) {
                throw new PacienteAlreadyExistsException("El paciente con RUT " + paciente.getRut() + " ya existe.");
            }
            Paciente newPaciente = pacienteService.save(paciente);
            return new ResponseEntity<>(new ApiResponse("Paciente creado exitosamente", newPaciente), HttpStatus.CREATED);
    
        } catch (PacienteAlreadyExistsException ex) {
            // Manejar la excepción y retornar 409 Conflict
            ApiResponse response = new ApiResponse(ex.getMessage(), null);
            return new ResponseEntity<>(response, HttpStatus.CONFLICT);
        }
    }


    // Obtener todos los pacientes
    @GetMapping
    public ResponseEntity<ApiResponse> getAllPacientes() {
        return new ResponseEntity<>(new ApiResponse("Lista de pacientes obtenida con éxito", pacienteService.findAll()), HttpStatus.OK);
    }

    // Obtener un paciente por su RUT
    @GetMapping("/{rut}")
    public ResponseEntity<ApiResponse> getPacienteByRut(@PathVariable String rut) {
        Paciente paciente = pacienteService.findByRut(rut);
        if (paciente == null) {
            return new ResponseEntity<>(new ApiResponse("Paciente no encontrado", null), HttpStatus.NOT_FOUND);
        }
        return new ResponseEntity<>(new ApiResponse("Paciente encontrado", paciente), HttpStatus.OK);
    }

    // Actualizar un paciente
    @PutMapping("/{rut}")
    public ResponseEntity<ApiResponse> updatePaciente(@PathVariable String rut, @Valid @RequestBody Paciente pacienteDetails) {
        Paciente paciente = pacienteService.findByRut(rut);
        if (paciente == null) {
            return new ResponseEntity<>(new ApiResponse("Paciente no encontrado", null), HttpStatus.NOT_FOUND);
        }
        
        // Actualizar los datos del paciente
        paciente.setNombres(pacienteDetails.getNombres());
        paciente.setApellidos(pacienteDetails.getApellidos());
        paciente.setTelefono(pacienteDetails.getTelefono());
        paciente.setCorreo(pacienteDetails.getCorreo());
        // Actualiza los demás campos según sea necesario
        
        Paciente updatedPaciente = pacienteService.save(paciente);
        return new ResponseEntity<>(new ApiResponse("Paciente actualizado con éxito", updatedPaciente), HttpStatus.OK);
    }

    // Eliminar un paciente
    @DeleteMapping("/{rut}")
    public ResponseEntity<ApiResponse> deletePaciente(@PathVariable String rut) {
        Paciente paciente = pacienteService.findByRut(rut);
        if (paciente == null) {
            return new ResponseEntity<>(new ApiResponse("Paciente no encontrado", null), HttpStatus.NOT_FOUND);
        }

        pacienteService.deleteByRut(rut);
        return new ResponseEntity<>(new ApiResponse("Paciente eliminado con éxito", null), HttpStatus.NO_CONTENT);
    }*/

}
