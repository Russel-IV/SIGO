package com.venato.sigo_backend.Repositories;

import java.util.List;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import com.venato.sigo_backend.DTO.UnidadCount;
import com.venato.sigo_backend.Encryption.AESCipher;
import com.venato.sigo_backend.Entities.Ticket;

@Repository
public class TicketRepository {

    @Autowired
    private AESCipher aesCipher;

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    public TicketRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate) {
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    private Ticket decryptTicket(Ticket ticket) {
        try {
            ticket.setRutPaciente(aesCipher.decrypt(ticket.getRutPaciente()));
            if(ticket.getRutTratante() != null){
                ticket.setRutTratante(aesCipher.decrypt(ticket.getRutTratante()));
            }
            if (ticket.getNombreTratante() != null){
                ticket.setNombreTratante(aesCipher.decrypt(ticket.getNombreTratante()));
            }

            if (ticket.getRespuesta() != null){
                ticket.setRespuesta(aesCipher.decrypt(ticket.getRespuesta()));
            }
            if (ticket.getParticipantes() != null){
                ticket.setParticipantes(ticket.getParticipantes().stream()
                    .map(participante -> {
                        try {
                            return aesCipher.decrypt(participante);
                        } catch (Exception e) {
                            e.printStackTrace();
                        }
                        return participante;
                    })
                    .collect(Collectors.toList())
                );
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return ticket;
    }

    public Ticket save(Ticket ticket) {
        try {
            ticket.setRutPaciente(aesCipher.encrypt(ticket.getRutPaciente()));
            if(ticket.getRutTratante() != null) {
                ticket.setRutTratante(aesCipher.encrypt(ticket.getRutTratante()));
            }
            if (ticket.getNombreTratante() != null) {
                ticket.setNombreTratante(aesCipher.encrypt(ticket.getNombreTratante()));
            }
            if (ticket.getRespuesta() != null) {
                ticket.setRespuesta(aesCipher.encrypt(ticket.getRespuesta()));
            }
            if (ticket.getParticipantes() != null && !ticket.getParticipantes().isEmpty()) {
                ticket.setParticipantes(ticket.getParticipantes().stream()
                    .map(participante -> {
                        try {
                            return aesCipher.encrypt(participante);
                        } catch (Exception e) {
                            e.printStackTrace();
                            return null; // O maneja el error de otra manera
                        }
                    })
                    .filter(Objects::nonNull) // Filtra nulls
                    .collect(Collectors.toList())
                );
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return primaryMongoTemplate.save(ticket);
    }
    

    public List<Ticket> findAll() {
        List<Ticket> tickets = primaryMongoTemplate.findAll(Ticket.class);
        tickets.forEach(this::decryptTicket);
        return tickets;
    }

    public List<Ticket> findByRut(String rut) {
        try {
            // Encripta el rut proporcionado para realizar la búsqueda encriptada
            String encryptedRut = aesCipher.encrypt(rut);
            Query query = new Query();
            query.addCriteria(Criteria.where("rutPaciente").is(encryptedRut));
    
            List<Ticket> encryptedTickets = primaryMongoTemplate.find(query, Ticket.class);
    
            return encryptedTickets.stream()
                .map(this::decryptTicket)
                .collect(Collectors.toList());
        } catch (Exception e) {
            e.printStackTrace(); // Manejo de excepciones en caso de error de cifrado
            return null;
        }
    }

    public Ticket findById(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        Ticket ticket = primaryMongoTemplate.findOne(query, Ticket.class);
        return decryptTicket(ticket);
    }

    // Método para encontrar Ticket que contenga el id de una solicitud en su array de solicitudes
    public Ticket findBySolicitudId(String solicitudId) {
        Query query = new Query();
        query.addCriteria(Criteria.where("solicitudes").in(solicitudId));
        Ticket ticket = primaryMongoTemplate.findOne(query, Ticket.class);
        return decryptTicket(ticket);
    }

    // Método para encontrar Tickets entre ciertas fechas
    public List<Ticket> findByDate(LocalDate DateStart, LocalDate DateEnd) {
        Query query = new Query();
        query.addCriteria(Criteria.where("fechaPresentacion").lte(DateEnd).gte(DateStart));
        List<Ticket> encryptedTickets = primaryMongoTemplate.find(query, Ticket.class);
    
        return encryptedTickets.stream()
            .map(this::decryptTicket)
            .collect(Collectors.toList());
    }

    // Método para obtener solicitudes por rut tratante
    public List<Ticket> findByRutTratante(String rut) {
        try{
            String encryptedRut = aesCipher.encrypt(rut);
            Query query = new Query();
            query.addCriteria(Criteria.where("rutTratante").is(encryptedRut));
            List<Ticket> encryptedTickets = primaryMongoTemplate.find(query, Ticket.class);
        
            return encryptedTickets.stream()
                .map(this::decryptTicket)
                .collect(Collectors.toList());
        } catch (Exception e) {
            e.printStackTrace(); 
            return null;
        }
    }

    // Método para obtener tickets por unidad
    public Map<String, Long> countTicketsByUnidadAndYear(int year) {
        // Crear un criterio para filtrar por el año en `fechaPresentacion`
        Criteria criteria = Criteria.where("fechaPresentacion").gte(LocalDate.of(year, 1, 1)).lte(LocalDate.of(year, 12, 31));
    
        Aggregation aggregation = Aggregation.newAggregation(
            Aggregation.match(criteria), // Filtrar tickets por el año especificado
            Aggregation.group("unidad").count().as("cantidad"),
            Aggregation.project("cantidad").and("unidad").previousOperation()
        );
    
        AggregationResults<UnidadCount> results = primaryMongoTemplate.aggregate(aggregation, Ticket.class, UnidadCount.class);
    
        return results.getMappedResults().stream()
            .collect(Collectors.toMap(
                UnidadCount::getUnidad, // Nombre de la unidad
                UnidadCount::getCantidad // Conteo de tickets
            ));
    }

    public void updateById(String id, Map<String, Object> updates) {
        try {
            Query query = new Query();
            query.addCriteria(Criteria.where("id").is(id));
            Update update = new Update();
    
            for (Map.Entry<String, Object> entry : updates.entrySet()) {
                String key = entry.getKey();
                Object value = entry.getValue();
                if (value != null) {
                    // Encriptar atributos sensibles antes de almacenarlos
                    if ("rutPaciente".equals(key) || "rutTratante".equals(key) ||
                        "nombreTratante".equals(key) || "respuesta".equals(key)) {
                        if (value instanceof String) {
                            value = aesCipher.encrypt((String) value);
                        }
                    }else if ("participantes".equals(key)) {
                        if (value instanceof List<?>) {
                            value = ((List<?>) value).stream()
                                .filter(item -> item instanceof String)
                                .map(item -> (String) item)
                                .map(participante -> {
                                    try {
                                        return aesCipher.encrypt(participante);
                                    } catch (Exception e) {
                                        e.printStackTrace();
                                    }
                                    return participante;
                                })
                                .collect(Collectors.toList());
                        }
                    }else if (key.equals("fechaPresentacion") && value instanceof String) {
                        try {
                            // Convertir String a LocalDate
                            LocalDate fecha = LocalDate.parse((String) value);
                            value = fecha;
                        } catch (DateTimeParseException e) {
                            System.err.println("Error al convertir fechaPresentacion: " + e.getMessage());
                            continue;
                        }
                    }
                    update.set(key, value);
                }
            }
    
            // Realiza la actualización
            primaryMongoTemplate.updateFirst(query, update, Ticket.class);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void deleteById(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        primaryMongoTemplate.remove(query, Ticket.class);
    }


    public List<Ticket> findTicketsBetweenDatesAndRut(LocalDateTime start, LocalDateTime end, String rutTratante) {
        try {
            String encryptedRut = aesCipher.encrypt(rutTratante);
            Query query = new Query();
            query.addCriteria(Criteria.where("rutTratante").is(encryptedRut)
                                    .and("fechaPresentacion").gte(start).lte(end));
            List<Ticket> tickets = primaryMongoTemplate.find(query, Ticket.class);
            return tickets.stream().map(this::decryptTicket).collect(Collectors.toList());
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

}
