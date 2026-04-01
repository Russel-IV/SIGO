package com.venato.sigo_backend.Encryption;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;
import java.nio.charset.StandardCharsets;

public class AESCipher {

    private final SecretKeySpec secretKey;

    public AESCipher(String secret) {
        byte[] key = secret.getBytes(StandardCharsets.UTF_8); // Usamos UTF-8
        this.secretKey = new SecretKeySpec(key, 0, 16, "AES"); // Clave de 16 bytes para AES-128
    }

    public String encrypt(String plainText) throws Exception {
        Cipher cipher = Cipher.getInstance("AES/ECB/PKCS5Padding");
        cipher.init(Cipher.ENCRYPT_MODE, secretKey);
        byte[] encryptedBytes = cipher.doFinal(plainText.getBytes(StandardCharsets.UTF_8)); // Usamos UTF-8
        return Base64.getEncoder().encodeToString(encryptedBytes);
    }

    public String decrypt(String encryptedText) throws Exception {
        Cipher cipher = Cipher.getInstance("AES/ECB/PKCS5Padding");
        cipher.init(Cipher.DECRYPT_MODE, secretKey);
        byte[] decodedBytes = Base64.getDecoder().decode(encryptedText);
        return new String(cipher.doFinal(decodedBytes), StandardCharsets.UTF_8); // Usamos UTF-8
    }

}
