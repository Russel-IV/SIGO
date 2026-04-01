package com.venato.sigo_backend.Repositories;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

import com.venato.sigo_backend.Entities.GlobalConfig;

import java.util.List;

@Repository
public class GlobalConfigRepository {

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    public GlobalConfigRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate) {
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    // Método para guardar o actualizar datos globales
    public GlobalConfig saveGlobalConfig(GlobalConfig globalConfig) {
        return primaryMongoTemplate.save(globalConfig);
    }

    // Método para obtener todos los datos globales
    public List<GlobalConfig> findAll() {
        return primaryMongoTemplate.findAll(GlobalConfig.class);
    }

    // Método para eliminar un dato global por ID
    public void deleteGlobalConfig(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        primaryMongoTemplate.remove(query, GlobalConfig.class);
    }

    // Método para buscar datos globales por ID
    public GlobalConfig findById(String id) {
        return primaryMongoTemplate.findById(id, GlobalConfig.class);
    }

    // Método para obtener el único registro de datos globales
    public GlobalConfig findUniqueGlobalConfig() {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is("global-id")); // ID único para los datos globales
        return primaryMongoTemplate.findOne(query, GlobalConfig.class);
    }
}
