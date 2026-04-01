package com.venato.sigo_backend.Repositories;

import java.util.List;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import com.venato.sigo_backend.Encryption.AESCipher;
import com.venato.sigo_backend.Entities.Solicitud;
import com.venato.sigo_backend.Entities.Ticket;

@Repository
public class SolicitudRepository {

    @Autowired
    private AESCipher aesCipher;

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    public SolicitudRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate) {
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    private Solicitud decryptSolicitud(Solicitud solicitud) {
        try {
            solicitud.setRutPaciente(aesCipher.decrypt(solicitud.getRutPaciente()));
            if(solicitud.getRutTratante() != null){
                solicitud.setRutTratante(aesCipher.decrypt(solicitud.getRutTratante()));
            }
            if (solicitud.getNombreTratante() != null){
                solicitud.setNombreTratante(aesCipher.decrypt(solicitud.getNombreTratante()));
            }

            if (solicitud.getObservaciones() != null){
                solicitud.setObservaciones(aesCipher.decrypt(solicitud.getObservaciones()));
            }

            if (solicitud.getComentarios() != null){
                solicitud.setComentarios(aesCipher.decrypt(solicitud.getComentarios()));
                
            }


        } catch (Exception e) {
            e.printStackTrace();
        }
        return solicitud;
    }

    public Solicitud save(Solicitud solicitud) {
        try {
            solicitud.setRutPaciente(aesCipher.encrypt(solicitud.getRutPaciente()));
            if(solicitud.getRutTratante() != null){
                solicitud.setRutTratante(aesCipher.encrypt(solicitud.getRutTratante()));
            }
            if (solicitud.getNombreTratante() != null){
                solicitud.setNombreTratante(aesCipher.encrypt(solicitud.getNombreTratante()));
            }

            if (solicitud.getObservaciones() != null){
                solicitud.setObservaciones(aesCipher.encrypt(solicitud.getObservaciones()));
            }

            if (solicitud.getComentarios() != null){
                solicitud.setComentarios(aesCipher.encrypt(solicitud.getComentarios()));
                
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return primaryMongoTemplate.save(solicitud);
    }

    public List<Solicitud> findAll() {
        List<Solicitud> solicitudes = primaryMongoTemplate.findAll(Solicitud.class);
        solicitudes.forEach(this::decryptSolicitud);
        return solicitudes;
        

    }

    public List<Solicitud> findByRut(String rut) {
        try {
            String encryptedRut = aesCipher.encrypt(rut);
            Query query = new Query();
            query.addCriteria(Criteria.where("rutPaciente").is(encryptedRut));
    
            List<Solicitud> encryptedSolicitudes = primaryMongoTemplate.find(query, Solicitud.class);
    
            return encryptedSolicitudes.stream()
                .map(this::decryptSolicitud)
                .collect(Collectors.toList());
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public Solicitud findById(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        Solicitud solicitud = primaryMongoTemplate.findOne(query, Solicitud.class);
        return decryptSolicitud(solicitud);
    }

    public List<Solicitud> findByTicketId(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("ticketId").is(id));
        List<Solicitud> solicitudes = primaryMongoTemplate.find(query, Solicitud.class);
        return solicitudes.stream()
            .map(this::decryptSolicitud)
            .collect(Collectors.toList());
    }

    // Método encontrar solicitudes entre ciertas fechas
    public List<Solicitud> findByDate(LocalDate DateStart, LocalDate DateEnd) {
        Query query = new Query();
        query.addCriteria(Criteria.where("fechaSolicitud").lte(DateEnd).gte(DateStart));
        List<Solicitud> solicitudes = primaryMongoTemplate.find(query, Solicitud.class);
        return solicitudes.stream()
            .map(this::decryptSolicitud)
            .collect(Collectors.toList());
    }

    // Método para obtener solicitudes por rut tratante
    public List<Solicitud> findByRutTratante(String rut) {
        try {
            String encryptedRut = aesCipher.encrypt(rut);
            Query query = new Query();
            query.addCriteria(Criteria.where("rutTratante").is(encryptedRut));
            List<Solicitud> solicitudes = primaryMongoTemplate.find(query, Solicitud.class);
            return solicitudes.stream()
                .map(this::decryptSolicitud)
                .collect(Collectors.toList());

        }catch (Exception e) {
            e.printStackTrace(); // Manejo de excepciones en caso de error de cifrado
            return null;
        }
    }

    // Método para obtener solicitudes de un tratante, segun sus pacientes asignados
    public List<Solicitud> findSolicitudesPacientesAsignados(
        String rutTratante, List<String> pacientesAsignados) {

       try{ 
            String encryptedRut = aesCipher.encrypt(rutTratante);
            // encriptar la lista de pacientesAsignados
            List<String> encryptedPacientesAsignados = pacientesAsignados.stream()
                .map(paciente -> {
                    try {
                        return aesCipher.encrypt(paciente);
                    } catch (Exception e) {
                        e.printStackTrace();
                        return null;
                    }
                })
                .collect(Collectors.toList());


            Query ticketQuery = new Query();
            ticketQuery.addCriteria(
                new Criteria().andOperator(
                    Criteria.where("rutTratante").is(encryptedRut), // Coincidencia del rutTratante
                    Criteria.where("rutPaciente").in(encryptedPacientesAsignados) // Validar si el rutPaciente está en la lista
                )
            );

            // 2. Obtenemos los tickets que cumplen con ambos criterios
            List<Ticket> tickets = primaryMongoTemplate.find(ticketQuery, Ticket.class);

            // 3. Extraemos las IDs de todas las solicitudes de los tickets obtenidos
            List<String> solicitudesIdsDesdeTickets = tickets.stream()
                .flatMap(ticket -> ticket.getSolicitudes().stream())
                .collect(Collectors.toList());

            // 4. Definimos la query para obtener solicitudes directamente por rutTratante
            Query solicitudesQuery = new Query();
            solicitudesQuery.addCriteria(Criteria.where("rutTratante").is(encryptedRut));

            // 5. Obtenemos las solicitudes que coinciden con el rutTratante
            List<Solicitud> solicitudesDirectas = primaryMongoTemplate.find(solicitudesQuery, Solicitud.class);

            // 6. Si existen solicitudes extraídas de los tickets, buscamos esas también
            if (!solicitudesIdsDesdeTickets.isEmpty()) {
                Query solicitudesDesdeTicketsQuery = new Query();
                solicitudesDesdeTicketsQuery.addCriteria(Criteria.where("id").in(solicitudesIdsDesdeTickets));
                List<Solicitud> solicitudesDesdeTickets = primaryMongoTemplate.find(solicitudesDesdeTicketsQuery, Solicitud.class);

                // 7. Combinamos ambas listas de solicitudes
                solicitudesDirectas.addAll(solicitudesDesdeTickets);
            }

            return solicitudesDirectas.stream()
                .map(this::decryptSolicitud)
                .collect(Collectors.toList());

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

            for (Map.Entry<String, Object> entry : updates.entrySet()) {
                String key = entry.getKey();
                Object value = entry.getValue();
        
                if (value != null) {
                    // Encriptar atributos sensibles antes de almacenarlos
                    if ("rutPaciente".equals(key) || "rutTratante".equals(key) ||
                    "nombreTratante".equals(key) || "observaciones".equals(key) || "comentarios".equals(key)) {
                       // Si el valor es una cadena (vacía o no), encriptarlo
                        if (value instanceof String) {
                            value = aesCipher.encrypt((String) value);
                        }
                    }
                    // Verificar si es el campo fechaSolicitud o fechaActualizacion y si es un String
                    if ((key.equals("fechaSolicitud") || key.equals("fechaActualizacion") || key.equals("fechaLimite") ||key.equals("fechaCompletado") ) && value instanceof String) {
                        try {
                            // Convertir String a LocalDate
                            LocalDate fecha = LocalDate.parse((String) value);
                            value = fecha;
                        } catch (DateTimeParseException e) {
                            System.err.println("Error al convertir " + key + ": " + e.getMessage());
                            continue;
                        }
                    }
                    update.set(key, value);
                }
            }
            primaryMongoTemplate.updateFirst(query, update, Solicitud.class);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void deleteById(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        primaryMongoTemplate.remove(query, Solicitud.class);
    } 
    public List<Solicitud> findSolicitudesBetweenDatesAndRut(LocalDateTime start, LocalDateTime end, String rutTratante) {
    try {
        String encryptedRut = aesCipher.encrypt(rutTratante);
        Query query = new Query();
        query.addCriteria(Criteria.where("rutTratante").is(encryptedRut)
                                  .and("fechaLimite").gte(start).lte(end));
        List<Solicitud> solicitudes = primaryMongoTemplate.find(query, Solicitud.class);
        return solicitudes.stream().map(this::decryptSolicitud).collect(Collectors.toList());
    } catch (Exception e) {
        e.printStackTrace();
        return null;
    }
}

    public List<Solicitud> findGesByYear(int year) {
        Query query = new Query();
        query.addCriteria(Criteria.where("fechaSolicitud").gte(LocalDate.of(year, 1, 1)).lte(LocalDate.of(year, 12, 31))
                                  .and("ges").is(1));
        List<Solicitud> solicitudes = primaryMongoTemplate.find(query, Solicitud.class);
        return solicitudes.stream().map(this::decryptSolicitud).collect(Collectors.toList());
        
    } 

    // metodo para encontrar solicitudes completadas
    public List<Solicitud> findSolicitudesCompletadas(int year ) {
        Query query = new Query();

        // Define el rango de fechas para el año especificado
        LocalDate startOfYear = LocalDate.of(year, 1, 1);
        LocalDate endOfYear = LocalDate.of(year, 12, 31);
        
        query.addCriteria(Criteria.where("estado").is(2)
                                    .and("ges").is(1)
                                    .and("fechaSolicitud").gte(startOfYear).lte(endOfYear));
        List<Solicitud> solicitudes = primaryMongoTemplate.find(query, Solicitud.class);
        return solicitudes.stream().map(this::decryptSolicitud).collect(Collectors.toList());
    } 

    // método para encontrar solicitudes pendientes
    public List<Solicitud> findSolicitudesPendientes(int year) {
        Query query = new Query();
    
        // Define el rango de fechas para el año especificado
        LocalDate startOfYear = LocalDate.of(year, 1, 1);
        LocalDate endOfYear = LocalDate.of(year, 12, 31);
    
        // Condición para encontrar solicitudes que no están completadas y que fueron solicitadas en el año especificado
        ZoneId chileZone = ZoneId.of("America/Santiago");
        query.addCriteria(Criteria.where("estado").is(0).and("ges").is(1)
                                        .and("fechaLimite").gt(LocalDate.now().atStartOfDay(chileZone).toLocalDate())
                                        .and("fechaSolicitud").gte(startOfYear).lte(endOfYear));
        
        List<Solicitud> solicitudes = primaryMongoTemplate.find(query, Solicitud.class);
        return solicitudes.stream().map(this::decryptSolicitud).collect(Collectors.toList());
    }

    public List<Solicitud> findSolicitudesVencidas(int year) {
        Query query = new Query();
        ZoneId chileZone = ZoneId.of("America/Santiago");
    
        // Define el rango de fechas para el año especificado
        LocalDate startOfYear = LocalDate.of(year, 1, 1);
        LocalDate endOfYear = LocalDate.of(year, 12, 31);
    
        // Condición para encontrar solicitudes que no están completadas,
        // cuya fecha límite ha pasado y que fueron solicitadas en el año especificado
        query.addCriteria(Criteria.where("estado").ne(2)
                                .and("ges").is(1)
                                 .and("fechaLimite").lt(LocalDate.now().atStartOfDay(chileZone).toLocalDate())
                                 .and("fechaSolicitud").gte(startOfYear).lte(endOfYear));
        
        List<Solicitud> solicitudes = primaryMongoTemplate.find(query, Solicitud.class);
        return solicitudes.stream().map(this::decryptSolicitud).collect(Collectors.toList());
    }



}
