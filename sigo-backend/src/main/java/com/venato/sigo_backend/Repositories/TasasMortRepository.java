package com.venato.sigo_backend.Repositories;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import com.venato.sigo_backend.Entities.IndiceCriticidad;

import java.util.List;
import java.util.Map;

@Repository
public class TasasMortRepository{

    private final MongoTemplate primaryMongoTemplate;

    @Autowired
    public TasasMortRepository(@Qualifier("primaryMongoTemplate") MongoTemplate primaryMongoTemplate){
        this.primaryMongoTemplate = primaryMongoTemplate;
    }

    public IndiceCriticidad saveIndice(IndiceCriticidad indice) {
        return primaryMongoTemplate.save(indice);
    }

    public List<IndiceCriticidad> findAll() {
        return primaryMongoTemplate.findAll(IndiceCriticidad.class);
    }

    public IndiceCriticidad findById(String id) {
        return primaryMongoTemplate.findById(id, IndiceCriticidad.class);
    }

    public List<IndiceCriticidad> findByCie(String cie10) {
        Query query = new Query();
        query.addCriteria(Criteria.where("cie10").is(cie10));
        return primaryMongoTemplate.find(query, IndiceCriticidad.class);
    }

    public void updateById(String id, Map<String, Object> updates) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        Update update = new Update();

        for (Map.Entry<String, Object> entry : updates.entrySet()) {
            String key = entry.getKey();
            Object value = entry.getValue();
    
            // Solo agregar la actualización si el valor no es nulo
            if (value != null) {
                update.set(key, value);
            }
        }
        primaryMongoTemplate.updateFirst(query, update, IndiceCriticidad.class);
    }

    public void deleteIndice(String id) {
        Query query = new Query();
        query.addCriteria(Criteria.where("id").is(id));
        primaryMongoTemplate.remove(query, IndiceCriticidad.class);
    }

}