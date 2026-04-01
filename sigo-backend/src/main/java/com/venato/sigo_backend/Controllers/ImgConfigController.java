package com.venato.sigo_backend.Controllers;

import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.venato.sigo_backend.Entities.ImgConfig;
import com.venato.sigo_backend.Services.ImgConfigService;

@RestController
@RequestMapping("/api/imgConfig")
public class ImgConfigController {

    @Autowired
    private ImgConfigService globalDataService;

    // Endpoint para actualizar o guardar los atributos globales
    @PostMapping
    public ResponseEntity<ImgConfig> actualizarAtributosGlobales(@RequestBody ImgConfig nuevosDatos) {
        ImgConfig updatedData = globalDataService.actualizarAtributosGlobales(nuevosDatos);
        return ResponseEntity.ok(updatedData);
    }

    // Endpoint para obtener los atributos globales
    @GetMapping
    public ResponseEntity<ImgConfig> obtenerAtributosGlobales() {
        Optional<ImgConfig> globalDataOpt = globalDataService.obtenerAtributosGlobales();
        return globalDataOpt.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

}
