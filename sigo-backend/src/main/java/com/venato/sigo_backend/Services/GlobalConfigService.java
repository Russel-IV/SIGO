package com.venato.sigo_backend.Services;

import java.text.SimpleDateFormat;
import java.time.ZoneId;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.venato.sigo_backend.Entities.GlobalConfig;
import com.venato.sigo_backend.Entities.Paciente;
import com.venato.sigo_backend.Repositories.GlobalConfigRepository;

@Service
public class GlobalConfigService {

    @Autowired
    private GlobalConfigRepository globalDataRepository;

    // Método para actualizar o guardar los datos globales
    public GlobalConfig actualizarAtributosGlobales(GlobalConfig nuevosDatos) {
        // Buscar los datos globales existentes
        GlobalConfig existingData = globalDataRepository.findUniqueGlobalConfig();
        
        if (existingData != null) {
            // Actualizar solo los campos que no son null en nuevosDatos
            if (nuevosDatos.getRutaEndpoint() != null) {
                existingData.setRutaEndpoint(nuevosDatos.getRutaEndpoint());
            }
            if (nuevosDatos.getRutaNombre() != null) {
                existingData.setRutaNombre(nuevosDatos.getRutaNombre());
            }
            if (nuevosDatos.getRutaFechaNacimiento() != null) {
                existingData.setRutaFechaNacimiento(nuevosDatos.getRutaFechaNacimiento());
            }
            if (nuevosDatos.getRutaSexo() != null) {
                existingData.setRutaSexo(nuevosDatos.getRutaSexo());
            }
            if (nuevosDatos.getRutaCorreo() != null) {
                existingData.setRutaCorreo(nuevosDatos.getRutaCorreo());
            }
            if (nuevosDatos.getRutaTelefono() != null) {
                existingData.setRutaTelefono(nuevosDatos.getRutaTelefono());
            }
            if (nuevosDatos.getMasculinoEqv() != null) {
                existingData.setMasculinoEqv(nuevosDatos.getMasculinoEqv());
            }
            if (nuevosDatos.getFemeninoEqv() != null) {
                existingData.setFemeninoEqv(nuevosDatos.getFemeninoEqv());
            }
            if (nuevosDatos.getFormatoFecha() != null) {
                existingData.setFormatoFecha(nuevosDatos.getFormatoFecha());
            }
            if (nuevosDatos.getTipoAutenticacion() != null) {
                existingData.setTipoAutenticacion(nuevosDatos.getTipoAutenticacion());
            }
            if (nuevosDatos.getApiKey() != null) {
                existingData.setApiKey(nuevosDatos.getApiKey());
            }
            if (nuevosDatos.getUsuario() != null) {
                existingData.setUsuario(nuevosDatos.getUsuario());
            }
            if (nuevosDatos.getContrasena() != null) {
                existingData.setContrasena(nuevosDatos.getContrasena());
            }
            
            // Guardar los datos actualizados en el repositorio
            return globalDataRepository.saveGlobalConfig(existingData);
        } else {
            // Si no existe, crear un nuevo registro global
            nuevosDatos.setId("global-id"); // Asegúrate de usar un ID fijo
            return globalDataRepository.saveGlobalConfig(nuevosDatos);
        }
    }
    

    // Método para obtener los atributos globales
    public GlobalConfig obtenerAtributosGlobales() {
        GlobalConfig globalData = globalDataRepository.findUniqueGlobalConfig();
        return globalData;
    }


    // Método para transformar datos de la API externa a un objeto Paciente
    public Paciente mapToPaciente(GlobalConfig  config, String jsonData) throws Exception {
        ObjectMapper objectMapper = new ObjectMapper();
        JsonNode root = objectMapper.readTree(jsonData);

        Paciente paciente = new Paciente();

        

        // Extraer valores según la configuración
        paciente.setEstado(0);
        paciente.setDiagnosticos(List.of());
        paciente.setTickets(List.of());
        paciente.setSolicitudes(List.of());
        paciente.setHistoria(List.of());
        paciente.setBitacora(List.of());
        paciente.setEtapa(2);
        paciente.setGes("0");
        paciente.setNombres(getValueFromJson(root, config.getRutaNombre()));
        paciente.setCorreo(getValueFromJson(root, config.getRutaCorreo()));
        paciente.setTelefono(config.getRutaTelefono());

        // Parsear y convertir la fecha de nacimiento al formato requerido
        String fechaNacimiento = getValueFromJson(root, config.getRutaFechaNacimiento());
        SimpleDateFormat formatter = new SimpleDateFormat(config.getFormatoFecha());
        paciente.setFechaNacimiento(formatter.parse(fechaNacimiento).toInstant().atZone(ZoneId.systemDefault()).toLocalDate());

        // Convertir sexo según la configuración
        String sexo = getValueFromJson(root, config.getRutaSexo());
        if (sexo.equalsIgnoreCase(config.getMasculinoEqv())) {
            paciente.setSexo(0); // Assuming 1 represents Male
        } else if (sexo.equalsIgnoreCase(config.getFemeninoEqv())) {
            paciente.setSexo(1); // Assuming 2 represents Female
        }

        return paciente;
    }

    // Método auxiliar para obtener valores anidados en JSON
    private String getValueFromJson(JsonNode root, String ruta) {
        String[] keys = ruta.split("/");
        JsonNode currentNode = root;
        for (String key : keys) {
            currentNode = currentNode.path(key);
        }
        return currentNode.asText();
    }
}
