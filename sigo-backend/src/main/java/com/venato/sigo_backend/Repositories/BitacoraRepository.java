package com.venato.sigo_backend.Repositories;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import com.venato.sigo_backend.Encryption.AESCipher;
import com.venato.sigo_backend.Entities.Bitacora;

@Repository
public class BitacoraRepository {

    @Autowired
    private AESCipher aesCipher;

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    public BitacoraRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate) {
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    private Bitacora decryptPaciente(Bitacora bitacora) {
        try {
            bitacora.setRutPaciente(aesCipher.decrypt(bitacora.getRutPaciente()));
            bitacora.setObservacion(aesCipher.decrypt(bitacora.getObservacion()));
        } catch (Exception e) {
            e.printStackTrace();
        }
        return bitacora;
    }

    public Bitacora save(Bitacora bitacora) {
        try {
            bitacora.setRutPaciente(aesCipher.encrypt(bitacora.getRutPaciente()));
            bitacora.setObservacion(aesCipher.encrypt(bitacora.getObservacion()));
        } catch (Exception e) {
            e.printStackTrace();
        }    
        return primaryMongoTemplate.save(bitacora);
    }

    public List<Bitacora> findAll() {
        List<Bitacora> bitacoras = primaryMongoTemplate.findAll(Bitacora.class);
        bitacoras.forEach(this::decryptPaciente);
        return bitacoras;
    }

    public List<Bitacora> findByRut(String rutPaciente) {
        try {
            String encryptedRut = aesCipher.encrypt(rutPaciente);
            Query query = new Query();
            query.addCriteria(Criteria.where("rutPaciente").is(encryptedRut));
            List<Bitacora> bitacoras = primaryMongoTemplate.find(query, Bitacora.class);
            bitacoras.forEach(this::decryptPaciente);
            return bitacoras;
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }    
    }

    public Bitacora findById(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        Bitacora bitacora = primaryMongoTemplate.findOne(query, Bitacora.class);
        return decryptPaciente(bitacora);
    }

    // Método para obtener las bitácoras de un paciente en el último mes o en el rango de días especificado
    public List<Bitacora> findByRutAndLastMonth(String rutPaciente, int days) {
        try {
            String encryptedRut = aesCipher.encrypt(rutPaciente);
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime pastDate = now.minusDays(days);

            Query query = new Query();
            query.addCriteria(Criteria.where("rutPaciente").is(encryptedRut)
                    .and("fecha").gte(pastDate).lte(now));

            List<Bitacora> bitacoras = primaryMongoTemplate.find(query, Bitacora.class);
            bitacoras.forEach(this::decryptPaciente);
            return bitacoras;
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        } 
    }

    public void updateById(String id, Map<String, Object> updates) {
        try {
            Query query = new Query();
            query.addCriteria(Criteria.where("id").is(id));

            Update update = new Update();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm");
            
            for (Map.Entry<String, Object> entry : updates.entrySet()) {
                
                String key = entry.getKey();
                Object value = entry.getValue();
                if (value != null) {
                    // Encriptar atributos sensibles antes de almacenarlos
                    if ("rutPaciente".equals(key) || "observacion".equals(key)) {
                    // Si el valor es una cadena (vacía o no), encriptarlo
                        if (value instanceof String) {
                            value = aesCipher.encrypt((String) value);
                        }
                    }
                    if (key.equals("fecha") && value instanceof String) {
                        try {
                            // Convertir String a LocalDateTime usando el patrón de fecha
                            LocalDateTime fecha = LocalDateTime.parse((String) value, formatter);
                            value = fecha;
                        } catch (DateTimeParseException e) {
                            System.err.println("Error al convertir fecha: " + e.getMessage());
                            continue;
                        }
                    }

                    update.set(key, value);
                }
            }
            primaryMongoTemplate.updateFirst(query, update, Bitacora.class);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void deleteById(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        primaryMongoTemplate.remove(query, Bitacora.class);
    }
}
