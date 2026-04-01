package com.venato.sigo_backend.Repositories;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

import com.venato.sigo_backend.Entities.LabConfig;

import java.util.List;

@Repository
public class LabConfigRepository {

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    public LabConfigRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate) {
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    // Método para guardar o actualizar configuraciones globales img
    public LabConfig saveLabConfig(LabConfig labConfig) {
        return primaryMongoTemplate.save(labConfig);
    }

    // Método para obtener todos los datos globales
    public List<LabConfig> findAll() {
        return primaryMongoTemplate.findAll(LabConfig.class);
    }

    // Método para eliminar un dato global por ID
    public void deleteLabConfig(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        primaryMongoTemplate.remove(query, LabConfig.class);
    }

    // Método para obtener el único registro de datos globales
    public LabConfig findUniqueLabConfig() {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is("global-id")); // ID único para los datos globales
        return primaryMongoTemplate.findOne(query, LabConfig.class);
    }

}
