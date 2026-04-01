package com.venato.sigo_backend.Config;

import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.MongoDatabaseFactory;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.SimpleMongoClientDatabaseFactory;
import org.springframework.data.mongodb.gridfs.GridFsTemplate;

@Configuration
public class MongoConfig {

    @Value("${spring.data.mongodb.primary.uri}")
    private String primaryUri;

    @Value("${spring.data.mongodb.secondary.uri}")
    private String secondaryUri;

    @Bean
    @Qualifier("primaryMongoTemplate")
    public MongoTemplate primaryMongoTemplate() {
        MongoClient mongoClient = MongoClients.create(primaryUri);
        MongoDatabaseFactory factory = new SimpleMongoClientDatabaseFactory(mongoClient, "sigo_database");
        return new MongoTemplate(factory);
    }

    @Bean
    @Qualifier("secondaryMongoTemplate")
    public MongoTemplate secondaryMongoTemplate() {
        MongoClient mongoClient = MongoClients.create(secondaryUri);
        MongoDatabaseFactory factory = new SimpleMongoClientDatabaseFactory(mongoClient, "imagenologia");
        return new MongoTemplate(factory);
    }

    @Bean(name = "mongoTemplate")
    @Qualifier("secondaryGridFsTemplate")
    public GridFsTemplate secondaryGridFsTemplate(@Qualifier("secondaryMongoTemplate") MongoTemplate mongoTemplate) {
        return new GridFsTemplate(mongoTemplate.getMongoDatabaseFactory(), mongoTemplate.getConverter());
    }
}

