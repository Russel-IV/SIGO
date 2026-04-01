package com.venato.sigo_backend.Repositories;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

import com.venato.sigo_backend.Entities.ImgConfig;

import java.util.List;

@Repository
public class ImgConfigRepository {

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    public ImgConfigRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate) {
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    // Método para guardar o actualizar configuraciones globales img
    public ImgConfig saveImgConfig(ImgConfig imgConfig) {
        return primaryMongoTemplate.save(imgConfig);
    }

    // Método para obtener todos los datos globales
    public List<ImgConfig> findAll() {
        return primaryMongoTemplate.findAll(ImgConfig.class);
    }

    // Método para eliminar un dato global por ID
    public void deleteImgConfig(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        primaryMongoTemplate.remove(query, ImgConfig.class);
    }

    // Método para obtener el único registro de datos globales
    public ImgConfig findUniqueImgConfig() {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is("global-id")); // ID único para los datos globales
        return primaryMongoTemplate.findOne(query, ImgConfig.class);
    }
}
