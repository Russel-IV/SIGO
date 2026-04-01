package com.venato.sigo_backend.Services;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.venato.sigo_backend.DTO.UserDTO;
import com.venato.sigo_backend.Entities.User;
import com.venato.sigo_backend.Repositories.UserRepository;
import java.util.stream.Collectors;


@Service
public class UserService {

    @Autowired
    final private UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User save(User user){
        return userRepository.save(user);
    }

    public Optional<UserDTO> findByUsername(String username) {
        Optional<User> userOptional = userRepository.findByUsername(username);
        return userOptional.map(this::convertToDTO);
    }

    public Optional<UserDTO> findByRut(String rut) {
        Optional<User> userOptional = userRepository.findByRut(rut);
        return userOptional.map(this::convertToDTO);
    }


    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    public List<UserDTO> findAll(){
        List<User> users = userRepository.findAll();
        return users.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public void deleteById(String id){
        userRepository.deleteById(id);
    }

    public User updateById(String id, Map<String, Object> updates){
        userRepository.updateById(id, updates);
        return userRepository.findById(id).orElseThrow();
    }

    public User findById(String id){
        return userRepository.findById(id).orElseThrow();
    }

    public UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setRut(user.getRut());
        dto.setNombres(user.getNombres());
        dto.setApellidos(user.getApellidos());
        dto.setCorreo(user.getCorreo());
        dto.setRole(user.getRole().name());
        dto.setTelefono(user.getTelefono());
        dto.setPacientesAsignados(user.getPacientesAsignados());
        return dto;
    }

    // Método para actualizar la contraseña
    public void updatePassword(String userId, String newPassword) {
        // Encriptar la nueva contraseña
        String encryptedPassword = passwordEncoder.encode(newPassword);

        // Buscar al usuario por su ID
        Optional<User> userOptional = userRepository.findById(userId);

        if (userOptional.isPresent()) {
            User user = userOptional.get();
            // Actualizar el campo password con la contraseña encriptada
            user.setPassword(encryptedPassword);
            // Guardar el usuario con la nueva contraseña
            userRepository.save(user);
        } else {
            throw new RuntimeException("User not found with id: " + userId);
        }
    }

    // Método para asignar un paciente a un médico
    public User asignarPaciente(String rutUser, String rutPaciente){
        userRepository.asignarPaciente(rutUser, rutPaciente);
        return userRepository.findByRut(rutUser).orElseThrow();
    }

    // Método para desasignar un paciente a un médico
    public User desasignarPaciente(String rutUser, String rutPaciente){
        userRepository.desasignarPaciente(rutUser, rutPaciente);
        return userRepository.findByRut(rutUser).orElseThrow();
    }

    // metodo para obtener todos los medicos
    public List<UserDTO> findMedicos(){
        List<User> users = userRepository.findMedicos();
        return users.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // metodo para obtener medico mediante el rut
    public UserDTO findMedicoByRut(String rut){
        Optional<User> user = userRepository.findMedicoByRut(rut);
        return user.map(this::convertToDTO).orElseThrow();
    }

    

}
