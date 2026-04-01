package com.venato.sigo_backend.Controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.venato.sigo_backend.DTO.ApiResponse;
import com.venato.sigo_backend.Entities.IndiceCriticidad;
import com.venato.sigo_backend.Exceptions.NotFoundException;
import com.venato.sigo_backend.Repositories.TasasMortRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/TasasMortalidad")
@RequiredArgsConstructor
@Validated
public class TasaMortController {
    private final TasasMortRepository tasasMortRepository;

    // Crear nueva tasa de mortalidad
    @PostMapping
    public ResponseEntity<?> createTasaMort(@Valid @RequestBody IndiceCriticidad indiceCriticidad) {
        IndiceCriticidad newindiceCriticidad = tasasMortRepository.saveIndice(indiceCriticidad);
        return new ResponseEntity<>(new ApiResponse("La tasa de mortalidad fue creada exitosamente", newindiceCriticidad), HttpStatus.CREATED);
    }

    // Obtener todas las tasas de mortalidad de la bd
    @GetMapping
    public ResponseEntity<List<IndiceCriticidad>> getAllTasasMort() {
        List<IndiceCriticidad> tasasMort = tasasMortRepository.findAll();
        return new ResponseEntity<>(tasasMort, HttpStatus.OK);
    }

    // Obtener tasa de mortalidad por su id
    @GetMapping("/id/{id}")
    public ResponseEntity<IndiceCriticidad> getTasaMortById(@PathVariable String id) {
        IndiceCriticidad tasaMort = tasasMortRepository.findById(id);
        return new ResponseEntity<>(tasaMort, HttpStatus.OK);
    }

    // Obtener tasa de mortalidad por su cie10
    @GetMapping("/cie10/{cie10}")
    public ResponseEntity<List<IndiceCriticidad>> getTasaMortByCie10(@PathVariable String cie10) {
        List<IndiceCriticidad> tasasMort = tasasMortRepository.findByCie(cie10);
        return new ResponseEntity<>(tasasMort, HttpStatus.OK);
    }

    // Actualizar la tasa de mortalidad por su ID
    @PutMapping("/id/{id}")
    public ResponseEntity<?> updateTasaMort(@PathVariable String id, @RequestBody Map<String, Object> updates) {
        IndiceCriticidad tasaMort = tasasMortRepository.findById(id);

        if (tasaMort == null) {
            throw new NotFoundException("No se encontró la tasa de mortalidad con id " + id);
        }

        tasasMortRepository.updateById(id, updates);
        IndiceCriticidad tasaMortUpdated = tasasMortRepository.findById(id);

        return new ResponseEntity<>(new ApiResponse("Se actualizo la tasa de mortalidad exitosamente.", tasaMortUpdated), HttpStatus.CREATED);
    }

    // Eliminar una tasa de mortalidad por su ID
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTasaMort(@PathVariable String id) {
        tasasMortRepository.deleteIndice(id);
        return new ResponseEntity<>(new ApiResponse("La tasa de mortalida fue eliminada exitosamente", null), HttpStatus.OK);
    }
}
