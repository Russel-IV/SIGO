package com.venato.sigo_backend.Repositories;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import com.venato.sigo_backend.DTO.DiagnosticoCount;
import com.venato.sigo_backend.DTO.EstadoCount;
import com.venato.sigo_backend.DTO.EtapaCount;
import com.venato.sigo_backend.Encryption.AESCipher;
import com.venato.sigo_backend.Entities.Paciente;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Repository
public class PacienteRepository {

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    private AESCipher aesCipher;

    @Autowired
    public PacienteRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate) {
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> safeCastToListOfMaps(Object obj) {
        if (obj instanceof List<?>) {
            List<?> list = (List<?>) obj;
            if (list.stream().allMatch(item -> item instanceof Map)) {
                return (List<Map<String, Object>>) list;
            }
        }
        return null; // o lanza una excepción si prefieres manejarlo de forma explícita
    }

    private Paciente decryptPaciente(Paciente paciente) {
        try {
            paciente.setRut(aesCipher.decrypt(paciente.getRut()));
            paciente.setNombres(aesCipher.decrypt(paciente.getNombres()));
            paciente.setApellidos(aesCipher.decrypt(paciente.getApellidos()));
            paciente.setCorreo(aesCipher.decrypt(paciente.getCorreo()));
            paciente.setTelefono(aesCipher.decrypt(paciente.getTelefono()));
        } catch (Exception e) {
            e.printStackTrace();
        }
        return paciente;
    }

    public Paciente save(Paciente paciente) {
        try {
            paciente.setRut(aesCipher.encrypt(paciente.getRut()));
            paciente.setNombres(aesCipher.encrypt(paciente.getNombres()));
            paciente.setApellidos(aesCipher.encrypt(paciente.getApellidos()));
            paciente.setCorreo(aesCipher.encrypt(paciente.getCorreo()));
            paciente.setTelefono(aesCipher.encrypt(paciente.getTelefono()));
        } catch (Exception e) {
            e.printStackTrace();
        }
        return primaryMongoTemplate.save(paciente);
    }

    public void saveAll(List<Paciente> pacientes) {
        pacientes.forEach(paciente -> {
            try {
                paciente.setRut(aesCipher.encrypt(paciente.getRut()));
                paciente.setNombres(aesCipher.encrypt(paciente.getNombres()));
                paciente.setApellidos(aesCipher.encrypt(paciente.getApellidos()));
                paciente.setCorreo(aesCipher.encrypt(paciente.getCorreo()));
                paciente.setTelefono(aesCipher.encrypt(paciente.getTelefono()));
            } catch (Exception e) {
                e.printStackTrace();
            }
        });
        primaryMongoTemplate.insertAll(pacientes);
    }

    public List<Paciente> findAll() {
        List<Paciente> pacientes = primaryMongoTemplate.findAll(Paciente.class);
        pacientes.forEach(this::decryptPaciente);
        return pacientes;
    }

    // Método para obtener pacientes con paginación
    public Page<Paciente> findPage(Pageable pageable) {
        Query query = new Query();
        long total = primaryMongoTemplate.count(query, Paciente.class);
        query.with(pageable);
        List<Paciente> pacientes = primaryMongoTemplate.find(query, Paciente.class);
        return new PageImpl<>(pacientes, pageable, total);
    }

    public Paciente findById(String id) {
        Paciente paciente = primaryMongoTemplate.findById(id, Paciente.class);
        return paciente != null ? decryptPaciente(paciente) : null;
    }

    public Paciente findByRut(String rut) {
        try {
            // Encripta el rut proporcionado para realizar la búsqueda encriptada
            String encryptedRut = aesCipher.encrypt(rut);
    
            // Crea la consulta con el rut encriptado
            Query query = new Query();
            query.addCriteria(Criteria.where("rut").is(encryptedRut));
    
            // Buscar y retornar el paciente encriptado
            Paciente encryptedPaciente = primaryMongoTemplate.findOne(query, Paciente.class);
    
            // Descifra el paciente antes de devolverlo
            return encryptedPaciente != null ? decryptPaciente(encryptedPaciente) : null;
        } catch (Exception e) {
            e.printStackTrace(); // Manejo de excepciones en caso de error de cifrado
            return null;
        }
    }

    // Método para buscar pacientes por una lista de RUTs
    public List<Paciente> findListByRuts(List<String> ruts) {
    try {
        // Encripta cada RUT en la lista
        List<String> encryptedRuts = new ArrayList<>();
        for (String rut : ruts) {
            encryptedRuts.add(aesCipher.encrypt(rut));
        }

        // Crea la consulta con la lista de RUTs encriptados
        Query query = new Query();
        query.addCriteria(Criteria.where("rut").in(encryptedRuts));

        // Buscar y retornar la lista de pacientes encriptados
        List<Paciente> encryptedPacientes = primaryMongoTemplate.find(query, Paciente.class);

        // Desencripta cada paciente antes de devolverlo
        return encryptedPacientes.stream()
                .map(this::decryptPaciente)
                .collect(Collectors.toList());
    } catch (Exception e) {
        e.printStackTrace(); // Manejo de excepciones en caso de error de cifrado
        return Collections.emptyList(); // Retorna una lista vacía en caso de error
    }
}

    // Método para contar pacientes por etapa
    public Map<String, Long> countPacientesByEtapa() {
        Aggregation aggregation = Aggregation.newAggregation(
            Aggregation.group("etapa").count().as("cantidad"),
            Aggregation.project("cantidad").and("etapa").previousOperation()
        );

        AggregationResults<EtapaCount> results = primaryMongoTemplate.aggregate(aggregation, Paciente.class, EtapaCount.class);

        return results.getMappedResults().stream()
        .filter(result -> {
            try {
                int etapa = Integer.parseInt(result.getEtapa());
                return etapa >= 0 && etapa <= 3;
            } catch (NumberFormatException e) {
                return false;
            }
        }) // Validación de la etapa
        .collect(Collectors.toMap(
            result -> {
                switch (result.getEtapa()) {
                    case "0":
                        return "Tamizaje";
                    case "1":
                        return "Diagnóstico";
                    case "2":
                        return "Tratamiento";
                    case "3":
                        return "Seguimiento";
                    default:
                        throw new IllegalArgumentException("Etapa inválida: " + result.getEtapa());
                }
            },
            EtapaCount::getCantidad
        ));
    }

    // Método para contar pacientes por estado (vivos y fallecidos)
    public Map<String, Long> countPacientesByEstado() {
        Aggregation aggregation = Aggregation.newAggregation(
            Aggregation.group("estado").count().as("cantidad"),
            Aggregation.project("cantidad").and("estado").previousOperation()
        );

        AggregationResults<EstadoCount> results = primaryMongoTemplate.aggregate(aggregation, Paciente.class, EstadoCount.class);

        return results.getMappedResults().stream()
        .collect(Collectors.toMap(
            result -> result.getEstado() == 0 ? "Con vida" : "Fallecido",
            EstadoCount::getCantidad
        ));
    }

    // Método para contar pacientes por diagnóstico
    public Map<String, Long> countPacientesByDiagnostico() {
        Aggregation aggregation = Aggregation.newAggregation(
            Aggregation.unwind("diagnosticos", true), // Aplana los arrays
            Aggregation.match(new Criteria().orOperator(
                Criteria.where("diagnosticos.cie10").ne(null),
                Criteria.where("diagnosticos.cie10").ne("")
            )), // Excluye diagnósticos nulos o vacíos
            Aggregation.group("diagnosticos.cie10").count().as("cantidad"),
            Aggregation.project("cantidad").and("_id").as("diagnostico") // _id es la clave del grupo
        );
    
        AggregationResults<DiagnosticoCount> results =
            primaryMongoTemplate.aggregate(aggregation, Paciente.class, DiagnosticoCount.class);
    
        return results.getMappedResults().stream()
            .filter(result -> result.getDiagnostico() != null) // Filtra cualquier diagnóstico nulo que quede
            .collect(Collectors.toMap(
                DiagnosticoCount::getDiagnostico, // Nombre del diagnóstico
                DiagnosticoCount::getCantidad // Conteo de pacientes
            ));
    }
    



    public void updateByRut(String rut, Map<String, Object> updates) {
        try {
            // Encripta el RUT proporcionado para realizar la búsqueda encriptada
            String encryptedRut = aesCipher.encrypt(rut);
    
            Query query = new Query();
            query.addCriteria(Criteria.where("rut").is(encryptedRut));
            Update update = new Update();
    
            for (Map.Entry<String, Object> entry : updates.entrySet()) {
                String key = entry.getKey();
                Object value = entry.getValue();
                if (value != null) {
                    // Encriptar atributos sensibles antes de almacenarlos
                    if ("rut".equals(key)) {
                        value = aesCipher.encrypt((String) value);
                    } else if ("nombres".equals(key)) {
                        value = aesCipher.encrypt((String) value);
                    } else if ("apellidos".equals(key)) {
                        value = aesCipher.encrypt((String) value);
                    } else if ("correo".equals(key)) {
                        value = aesCipher.encrypt((String) value);
                    } else if ("telefono".equals(key)) {
                        value = aesCipher.encrypt((String) value);
                    }
                    // Verificar si es una fecha y tratar el valor en consecuencia
                    if ((key.equals("fechaLimite") || key.equals("fechaNacimiento") || key.equals("fechaDefuncion") || key.equals("fechaIngreso")) && value instanceof String) {
                        String stringValue = (String) value;
                        if (stringValue.isEmpty()) {
                            value = null; // Actualiza a null si el valor es una cadena vacía
                        } else {
                            try {
                                // Intenta convertir el String a LocalDate
                                LocalDate fecha = LocalDate.parse(stringValue);
                                value = fecha;
                            } catch (DateTimeParseException e) {
                                System.err.println("Error al convertir " + key + ": " + e.getMessage());
                                continue;
                            }
                        }
                    }

                    // Verificar y convertir fechas dentro de diagnosticos
                    if ("diagnosticos".equals(key)) {
                        List<Map<String, Object>> diagnosticosList = safeCastToListOfMaps(value);
                        if (diagnosticosList != null) {
                            for (Map<String, Object> diagnostico : diagnosticosList) {
                                if (diagnostico.containsKey("fecha") && diagnostico.get("fecha") instanceof String) {
                                    try {
                                        LocalDate fecha = LocalDate.parse((String) diagnostico.get("fecha"));
                                        diagnostico.put("fecha", fecha);
                                    } catch (DateTimeParseException e) {
                                        System.err.println("Error al convertir la fecha en diagnosticos: " + e.getMessage());
                                    }
                                }
                            }
                        } else {
                            System.err.println("Error: diagnosticos no contiene una lista de mapas válidos.");
                        }
                    }
    
                    update.set(key, value);
                }
            }
    
            // Realiza la actualización
            primaryMongoTemplate.updateFirst(query, update, Paciente.class);
        } catch (Exception e) {
            e.printStackTrace(); // Manejo de excepciones en caso de error de cifrado
        }
    }

    public void deleteByRut(String rut) {
        try {
            // Encripta el RUT proporcionado para realizar la búsqueda encriptada
            String encryptedRut = aesCipher.encrypt(rut);
    
            Query query = new Query();
            query.addCriteria(Criteria.where("rut").is(encryptedRut));
    
            // Realiza la eliminación
            primaryMongoTemplate.remove(query, Paciente.class);
        } catch (Exception e) {
            e.printStackTrace(); // Manejo de excepciones en caso de error de cifrado
        }
    }

}


