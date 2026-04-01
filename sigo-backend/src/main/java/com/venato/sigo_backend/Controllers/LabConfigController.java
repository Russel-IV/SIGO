package com.venato.sigo_backend.Controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;

import com.venato.sigo_backend.Entities.LabConfig;
import com.venato.sigo_backend.Services.LabConfigService;

@RestController
@RequestMapping("/api/labConfig")
public class LabConfigController {

    @Autowired
    private LabConfigService globalDataService;

    // Endpoint para actualizar o guardar los atributos globales
    @PostMapping
    public ResponseEntity<LabConfig> actualizarAtributosGlobales(@RequestBody LabConfig nuevosDatos) {
        LabConfig updatedData = globalDataService.actualizarAtributosGlobales(nuevosDatos);
        return ResponseEntity.ok(updatedData);
    }

    // Endpoint para obtener los atributos globales
    @GetMapping
    public ResponseEntity<LabConfig> obtenerAtributosGlobales() {
        Optional<LabConfig> globalDataOpt = globalDataService.obtenerAtributosGlobales();
        return globalDataOpt.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

}
