package com.venato.sigo_backend.Services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.venato.sigo_backend.Entities.LabConfig;
import com.venato.sigo_backend.Repositories.LabConfigRepository;
import java.util.Optional;

@Service
public class LabConfigService {

    @Autowired
    private LabConfigRepository globalDataRepository;

    // Método para actualizar o guardar los datos globales
    public LabConfig actualizarAtributosGlobales(LabConfig nuevosDatos) {
        // Buscar los datos globales existentes
        LabConfig existingData = globalDataRepository.findUniqueLabConfig();
        
        if (existingData != null) {
            // Actualizar solo los campos que no son null en nuevosDatos
            if (nuevosDatos.getRutaEndpoint() != null) {
                existingData.setRutaEndpoint(nuevosDatos.getRutaEndpoint());
            }
            if (nuevosDatos.getRutaExamenes() != null) {
                existingData.setRutaExamenes(nuevosDatos.getRutaExamenes());
            }
            if (nuevosDatos.getIdentificadorID() != null) {
                existingData.setIdentificadorID(nuevosDatos.getIdentificadorID());
            }
            if (nuevosDatos.getEnlaceDescarga() != null) {
                existingData.setEnlaceDescarga(nuevosDatos.getEnlaceDescarga());
            }
            // Guardar los datos actualizados en el repositorio
            return globalDataRepository.saveLabConfig(existingData);
        } else {
            // Si no existe, crear un nuevo registro global
            nuevosDatos.setId("global-id"); // Asegúrate de usar un ID fijo
            return globalDataRepository.saveLabConfig(nuevosDatos);
        }
    }
    

    // Método para obtener los atributos globales
    public Optional<LabConfig> obtenerAtributosGlobales() {
        LabConfig globalData = globalDataRepository.findUniqueLabConfig();
        return Optional.ofNullable(globalData);
    }

}
