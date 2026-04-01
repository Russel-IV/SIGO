package com.venato.sigo_backend.Encryption;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class EncryptionConfig {

    @Bean
    public AESCipher aesCipher() {
        String secretKey = "clave-secreta-16bytes"; // Asegúrate de que sea una clave de 16 caracteres
        return new AESCipher(secretKey);
    }
}
