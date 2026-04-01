package com.venato.sigo_backend.Controllers;

import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.venato.sigo_backend.Entities.GlobalConfig;
import com.venato.sigo_backend.Entities.Paciente;
import com.venato.sigo_backend.Services.GlobalConfigService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/globalConfig")
@RequiredArgsConstructor
@Validated
public class GlobalConfigController {

    @Autowired
    private GlobalConfigService globalDataService;

    // Endpoint para actualizar o guardar los atributos globales
    @PostMapping
    public ResponseEntity<GlobalConfig> actualizarAtributosGlobales(@RequestBody GlobalConfig nuevosDatos) {
        GlobalConfig updatedData = globalDataService.actualizarAtributosGlobales(nuevosDatos);
        return ResponseEntity.ok(updatedData);
    }

    // Endpoint para obtener los atributos globales
    @GetMapping
    public ResponseEntity<GlobalConfig> obtenerAtributosGlobales() {
        Optional<GlobalConfig> globalDataOpt = Optional.ofNullable(globalDataService.obtenerAtributosGlobales());
        return globalDataOpt.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Endpoint para transformar los datos de la API externa en un paciente
    @PostMapping("/transform")
    public ResponseEntity<Paciente> transformDataToPaciente(@RequestBody String jsonData) throws Exception {
        // Obtener la configuración
        GlobalConfig globalCongif = globalDataService.obtenerAtributosGlobales();

        // Transformar el JSON en un objeto Paciente
        Paciente paciente = globalDataService.mapToPaciente(globalCongif, jsonData);

        return new ResponseEntity<>(paciente, HttpStatus.CREATED);
    }

}
