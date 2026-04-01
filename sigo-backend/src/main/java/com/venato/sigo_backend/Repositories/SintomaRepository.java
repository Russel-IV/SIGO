package com.venato.sigo_backend.Repositories;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

import com.venato.sigo_backend.Entities.Sintoma;

import java.util.List;

@Repository
public class SintomaRepository {

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    public SintomaRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate) {
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    public Sintoma saveSintoma(Sintoma sintoma) {
        return primaryMongoTemplate.save(sintoma);
    }

    public List<Sintoma> findAll() {
        return primaryMongoTemplate.findAll(Sintoma.class);
    }

    public void deleteSintoma(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        primaryMongoTemplate.remove(query, Sintoma.class);
    }

    public Sintoma findById(String id) {
        return primaryMongoTemplate.findById(id, Sintoma.class);
    }


}
