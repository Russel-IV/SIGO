package com.venato.sigo_backend.Services;

import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.venato.sigo_backend.Entities.ImgConfig;
import com.venato.sigo_backend.Repositories.ImgConfigRepository;

@Service
public class ImgConfigService {

    @Autowired
    private ImgConfigRepository globalDataRepository;

    // Método para actualizar o guardar los datos globales
    public ImgConfig actualizarAtributosGlobales(ImgConfig nuevosDatos) {
        // Buscar los datos globales existentes
        ImgConfig existingData = globalDataRepository.findUniqueImgConfig();
        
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
            return globalDataRepository.saveImgConfig(existingData);
        } else {
            // Si no existe, crear un nuevo registro global
            nuevosDatos.setId("global-id"); // Asegúrate de usar un ID fijo
            return globalDataRepository.saveImgConfig(nuevosDatos);
        }
    }
    

    // Método para obtener los atributos globales
    public Optional<ImgConfig> obtenerAtributosGlobales() {
        ImgConfig globalData = globalDataRepository.findUniqueImgConfig();
        return Optional.ofNullable(globalData);
    }

}
