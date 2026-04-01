package com.venato.sigo_backend.Controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.venato.sigo_backend.DTO.ApiResponse;
import com.venato.sigo_backend.Entities.Sintoma;
import com.venato.sigo_backend.Repositories.SintomaRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/sintomas")
@RequiredArgsConstructor
@Validated
public class SintomaController {
    
    private final SintomaRepository sintomaRepository;

    // Crear nuevo sintoma
    @PostMapping
    public ResponseEntity<?> createSintoma(@Valid @RequestBody Sintoma sintoma) {
        Sintoma newSintoma = sintomaRepository.saveSintoma(sintoma);
        return new ResponseEntity<>(new ApiResponse("Sintoma creado exitosamente", newSintoma), HttpStatus.CREATED);
    }

    // Obtener todos los sintomas
    @GetMapping
    public ResponseEntity<List<Sintoma>> getAllSintomas() {
        List<Sintoma> sintomas = sintomaRepository.findAll();
        return new ResponseEntity<>(sintomas, HttpStatus.OK);
    }

    // Obtener sintoma por id
    @GetMapping("/{id}")
    public ResponseEntity<Sintoma> getSintomaById(@PathVariable String id) {
        Sintoma sintoma = sintomaRepository.findById(id);
        return new ResponseEntity<>(sintoma, HttpStatus.OK);
    }

    // Eliminar sintoma
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSintoma(@PathVariable String id) {
        sintomaRepository.deleteSintoma(id);
        return new ResponseEntity<>(new ApiResponse("Sintoma eliminado exitosamente", null), HttpStatus.OK);
    }

}
