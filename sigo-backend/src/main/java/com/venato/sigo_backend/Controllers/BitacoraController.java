package com.venato.sigo_backend.Controllers;

import java.util.List;
import java.util.Map;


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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.venato.sigo_backend.DTO.ApiResponse;
import com.venato.sigo_backend.Entities.Bitacora;
import com.venato.sigo_backend.Entities.Paciente;
import com.venato.sigo_backend.Exceptions.NotFoundException;
import com.venato.sigo_backend.Services.BitacoraService;
import com.venato.sigo_backend.Services.PacienteService;

import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/bitacoras")
@RequiredArgsConstructor
public class BitacoraController {

    private final BitacoraService bitacoraService;
    private final PacienteService pacienteService;

    // Crear una nueva bitacora
    @PostMapping
    public ResponseEntity<?> saveBitacora(@RequestBody Bitacora bitacora) {

        // Verificar si el rutPaciente existe en la base de datos
        Paciente paciente = pacienteService.findByRut(bitacora.getRutPaciente());
        if (paciente == null) {
            throw new NotFoundException("El paciente con RUT " + bitacora.getRutPaciente() + " no fue encontrado.");
        }

        // Guardar la bitácora
        Bitacora savedBitacora = bitacoraService.save(bitacora);

        // Actualizar el array de bitacoras del paciente
        paciente.getBitacora().add(savedBitacora.getId());
        pacienteService.save(paciente);

        return new ResponseEntity<>(new ApiResponse("Bitacora creada exitosamente", savedBitacora), HttpStatus.CREATED);
    }

    // Obtener lista de todas las bitacoras
    @GetMapping
    public ResponseEntity<List<Bitacora>> findAll() {
        List<Bitacora> bitacoras = bitacoraService.findAll();
        return new ResponseEntity<>(bitacoras, HttpStatus.OK);
    }

    // Obtener lista de todas la bitacoras asociadas a un rut de un paciente
    @GetMapping("/{rut}")
    public ResponseEntity<List<Bitacora>> findByRut(@PathVariable String rut) {
        Paciente paciente = pacienteService.findByRut(rut);
        if (paciente == null) {
            throw new NotFoundException("El paciente con RUT " + rut + " no fue encontrado.");
        }
        List<Bitacora> bitacoras = bitacoraService.findByRut(rut);
        if (bitacoras == null || bitacoras.isEmpty()) {
            throw new NotFoundException("No se encontraron bitácoras asociadas al paciente con RUT " + rut);
        }
        return new ResponseEntity<>(bitacoras, HttpStatus.OK);
    }

    // Obtener lista de todas las bitacoras del ultimo mes o dias especificados asociadas a un rut
    @GetMapping("/lastDays/{rut}")
    public ResponseEntity<List<Bitacora>> getLastMonthBitacorasByRut(@PathVariable String rut, @RequestParam(defaultValue = "30") int days) {
        Paciente paciente = pacienteService.findByRut(rut);
        if (paciente == null) {
            throw new NotFoundException("El paciente con RUT " + rut + " no fue encontrado.");
        }
        List<Bitacora> bitacoras = bitacoraService.findByRutAndLastMonth(rut, days);
        if (bitacoras == null || bitacoras.isEmpty()) {
            throw new NotFoundException("No se encontraron bitácoras asociadas al paciente con RUT " + rut); 
        }
        return new ResponseEntity<>(bitacoras, HttpStatus.OK);
    }

    // Actualizar una bitacora
    @PutMapping("/{id}")
    public ResponseEntity<?> updateBitacora(@PathVariable String id, @RequestBody Map<String, Object> updates) {
        Bitacora existingBitacora = bitacoraService.findById(id);

        if (existingBitacora == null) {
            throw new NotFoundException("Bitacora no encontrada con id " + id);
        }

        Bitacora bitacoraUpdated = bitacoraService.updateById(id, updates);
        return new ResponseEntity<>(new ApiResponse("Bitacora actualizada exitosamente.", bitacoraUpdated), HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteById(@PathVariable String id) {
        Bitacora existingBitacora = bitacoraService.findById(id);
        if (existingBitacora == null) {
            throw new NotFoundException("Bitacora no encontrada con id " + id);
        }

        // Actualizar la lista de bitacoras del paciente
        Paciente paciente = pacienteService.findByRut(existingBitacora.getRutPaciente());
        if (paciente != null) {
            List<String> bitacorasPaciente = paciente.getBitacora();
            if (bitacorasPaciente != null) {
                bitacorasPaciente.removeIf(bitacoraId -> bitacoraId.equals(existingBitacora.getId()));
                paciente.setBitacora(bitacorasPaciente);
                pacienteService.save(paciente);
            }
        }
        bitacoraService.deleteById(id);
        return ResponseEntity.status(HttpStatus.OK).body("Bitacora eliminada correctamente.");
    }
}
