package com.venato.sigo_backend.Repositories;

import com.venato.sigo_backend.Encryption.AESCipher;
import com.venato.sigo_backend.Entities.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
public class UserRepository {  

    @Autowired
    private AESCipher aesCipher;

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    public UserRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate) {
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    private Optional<User> decryptUser(User user) {
        try {
            user.setRut(aesCipher.decrypt(user.getRut()));
            user.setUsername(aesCipher.decrypt(user.getUsername()));
            user.setNombres(aesCipher.decrypt(user.getNombres()));
            user.setApellidos(aesCipher.decrypt(user.getApellidos()));
            user.setCorreo(aesCipher.decrypt(user.getCorreo()));
            user.setTelefono(aesCipher.decrypt(user.getTelefono()));
            user.setPacientesAsignados(user.getPacientesAsignados().stream().map(paciente -> {
                try {
                    return aesCipher.decrypt(paciente);
                } catch (Exception e) {
                    e.printStackTrace();
                    return paciente;
                }
            }).collect(Collectors.toList()));


      
        } catch (Exception e) {
            e.printStackTrace();
        }
        return Optional.of(user);
    }

    public boolean existsByUsername(String username) {
        try {
            String encryptedUsername = aesCipher.encrypt(username);

            Query query = new Query();
            query.addCriteria(Criteria.where("username").is(encryptedUsername));
            return primaryMongoTemplate.exists(query, User.class);
        } catch (Exception e) {
            e.printStackTrace(); // Manejo de excepciones en caso de error de cifrado
            return false;
        }
    }

    public Optional<User> findByUsername(String username) {
        try {
            String encryptedUsername = aesCipher.encrypt(username);
            Query query = new Query();
            query.addCriteria(Criteria.where("username").is(encryptedUsername));
            Optional<User> encryptedUser = Optional.ofNullable(primaryMongoTemplate.findOne(query, User.class));
            // Descifra el paciente antes de devolverlo
            return encryptedUser.isPresent() ? decryptUser(encryptedUser.get()) : Optional.empty();

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public Optional<User> findByRut(String rut) {
        try {
            String encryptedRut= aesCipher.encrypt(rut);
            Query query = new Query();
            query.addCriteria(Criteria.where("rut").is(encryptedRut));
            Optional<User> encryptedUser = Optional.ofNullable(primaryMongoTemplate.findOne(query, User.class));
            return encryptedUser.isPresent() ? decryptUser(encryptedUser.get()) : Optional.empty();
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public List<User> findAll(){
        Query query = new Query();
        List<User> users = primaryMongoTemplate.find(query, User.class);
        users.forEach(this::decryptUser);
        return users;

    }
    
    public User save(User user) {
        try {
            user.setRut(aesCipher.encrypt(user.getRut()));
            user.setUsername(aesCipher.encrypt(user.getUsername()));
            user.setNombres(aesCipher.encrypt(user.getNombres()));
            user.setApellidos(aesCipher.encrypt(user.getApellidos()));
            user.setCorreo(aesCipher.encrypt(user.getCorreo()));
            user.setTelefono(aesCipher.encrypt(user.getTelefono()));
            user.setPacientesAsignados(user.getPacientesAsignados().stream().map(paciente -> {
                try {
                    return aesCipher.encrypt(paciente);
                } catch (Exception e) {
                    e.printStackTrace();
                    return paciente;
                }
            }).collect(Collectors.toList()));
        }catch (Exception e) {
            e.printStackTrace();
        }
        return primaryMongoTemplate.save(user);
    }

    public Optional<User> findById(String id) {

        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        Optional<User> user = Optional.ofNullable(primaryMongoTemplate.findOne(query, User.class));
        return user.isPresent() ? decryptUser(user.get()) : Optional.empty();
    }

    public void updateById(String id, Map<String, Object> updates) {
        try {
            Query query = new Query();
            query.addCriteria(Criteria.where("id").is(id));

            Update update = new Update();
            for (Map.Entry<String, Object> entry : updates.entrySet()) {
                String key = entry.getKey();
                Object value = entry.getValue();
        
                // Solo agregar la actualización si el valor no es nulo
                if (value != null) {
                    // Encriptar atributos sensibles antes de almacenarlos
                    if ("rut".equals(key) || "username".equals(key) ||
                    "correo".equals(key) || "telefono".equals(key) || "nombres".equals(key) || "apellidos".equals(key)) {
                       // Si el valor es una cadena (vacía o no), encriptarlo
                        if (value instanceof String) {
                            value = aesCipher.encrypt((String) value);
                        }
                    }else if ("pacientesAsignados".equals(key)) {
                        // Si el valor es una lista de pacientes, encriptar cada uno
                        if (value instanceof List<?>) {
                            value = ((List<?>) value).stream()
                                    .filter(item -> item instanceof String)
                                    .map(paciente -> {
                                        try {
                                            return aesCipher.encrypt((String) paciente);
                                        } catch (Exception e) {
                                            e.printStackTrace();
                                            return (String) paciente;
                                        }
                                    }).collect(Collectors.toList());
                        }
                    }

                    update.set(key, value);
                }
            }
            primaryMongoTemplate.updateFirst(query, update, User.class);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void deleteById(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        primaryMongoTemplate.remove(query, User.class);
    }

    public void asignarPaciente(String rutUser, String rutPaciente) {
        try {
            String encryptedRutPaciente = aesCipher.encrypt(rutPaciente);
            String encryptedRutUser = aesCipher.encrypt(rutUser);
            Query query = new Query();
            query.addCriteria(Criteria.where("rut").is(encryptedRutUser));

            Update update = new Update();
            update.addToSet("pacientesAsignados", encryptedRutPaciente);

            primaryMongoTemplate.updateFirst(query, update, User.class);

        }catch (Exception e) {
            e.printStackTrace();
        }
    
    }

    public void desasignarPaciente(String rutUser, String rutPaciente) {
        try {
            String encryptedRutPaciente = aesCipher.encrypt(rutPaciente);
            String encryptedRutUser = aesCipher.encrypt(rutUser);
            Query query = new Query();
            query.addCriteria(Criteria.where("rut").is(encryptedRutUser));

            Update update = new Update();
            update.pull("pacientesAsignados", encryptedRutPaciente);

            primaryMongoTemplate.updateFirst(query, update, User.class);
        }catch (Exception e) {
            e.printStackTrace();
        }
        
    }

    public List<User> findMedicos() {
        Query query = new Query();
        query.addCriteria(Criteria.where("role").is("MEDICO"));
        List<User> users = primaryMongoTemplate.find(query, User.class);
        users.forEach(this::decryptUser);
        return users;
    }

    // metodo para obtener medico mediante el rut
    public Optional<User> findMedicoByRut(String rut) {
        try {
            String encryptedRutUser = aesCipher.encrypt(rut);
            Query query = new Query();
            query.addCriteria(Criteria.where("rut").is(encryptedRutUser));
            query.addCriteria(Criteria.where("role").is("MEDICO"));
            Optional<User> user = Optional.ofNullable(primaryMongoTemplate.findOne(query, User.class));
            return user.isPresent() ? decryptUser(user.get()) : Optional.empty();
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
        
    }

}