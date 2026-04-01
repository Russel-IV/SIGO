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

import com.venato.sigo_backend.Entities.Calendar;

@Repository
public class CalendarRepository {

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    public CalendarRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate) {
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    public Calendar save(Calendar calendar) {
        return primaryMongoTemplate.save(calendar);
    }

    public List<Calendar> findAll() {
        return primaryMongoTemplate.findAll(Calendar.class);
    }

    public List<Calendar> findByRut(String rutTratante) {
        Query query = new Query();
        query.addCriteria(Criteria.where("rutTratante").is(rutTratante));
        return primaryMongoTemplate.find(query, Calendar.class);
    }

    public Calendar findById(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        return primaryMongoTemplate.findOne(query, Calendar.class);
    }

    // Método para obtener los eventos de un paciente en el último mes
    public List<Calendar> findByRutAndLastMonth(String rutPaciente, int days) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime pastDate = now.minusDays(days);

        Query query = new Query();
        query.addCriteria(Criteria.where("rutPaciente").is(rutPaciente)
                .and("fecha").gte(pastDate).lte(now));  // Rango de fechas

        return primaryMongoTemplate.find(query, Calendar.class);
        
    }

    public List<Calendar> findEventsBetweenDatesAndRut(LocalDateTime startDate, LocalDateTime endDate, String rutTratante) {
        Query query = new Query();
        query.addCriteria(Criteria.where("fecha").gte(startDate).lt(endDate).and("rutTratante").is(rutTratante));
        return primaryMongoTemplate.find(query, Calendar.class);
    }

    public void updateById(String id, Map<String, Object> updates) {
        // Crear una consulta para encontrar el evento del calendario por su ID
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));

        // Definir las actualizaciones
        Update update = new Update();
        
        // Formato para la fecha de tipo LocalDateTime (según el patrón en la anotación @JsonFormat)
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm");
        
        // Iterar sobre el mapa de actualizaciones
        for (Map.Entry<String, Object> entry : updates.entrySet()) {
            String key = entry.getKey();
            Object value = entry.getValue();
    
            // Solo agregar la actualización si el valor no es nulo
            if (value != null) {
                // Verificar si es el campo "fecha" y si es un String
                if (key.equals("fecha") && value instanceof String) {
                    try {
                        // Convertir String a LocalDateTime usando el patrón de fecha
                        LocalDateTime fecha = LocalDateTime.parse((String) value, formatter);
                        value = fecha;
                    } catch (DateTimeParseException e) {
                        System.err.println("Error al convertir fecha: " + e.getMessage());
                        // Puedes lanzar una excepción aquí si quieres detener la ejecución o continuar
                        continue;
                    }
                }

                // Agregar el valor al Update, ya sea LocalDateTime u otro tipo
                update.set(key, value);
            }
        }

        // Ejecutar la actualización
        primaryMongoTemplate.updateFirst(query, update, Calendar.class);
    }

    public void deleteById(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        primaryMongoTemplate.remove(query, Calendar.class);
    }
}
