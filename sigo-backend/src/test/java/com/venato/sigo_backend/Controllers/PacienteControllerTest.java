// package com.venato.sigo_backend.Controllers;

// import com.fasterxml.jackson.databind.ObjectMapper;
// import com.venato.sigo_backend.Entities.Paciente;
// import com.venato.sigo_backend.Jwt.JwtService;
// import com.venato.sigo_backend.Services.PacienteService;
// import com.venato.sigo_backend.Services.TicketService;
// import com.venato.sigo_backend.Services.BitacoraService;
// import org.junit.jupiter.api.BeforeEach;
// import org.junit.jupiter.api.Test;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
// import org.springframework.boot.test.mock.mockito.MockBean;
// import org.springframework.context.annotation.Bean;
// import org.springframework.context.annotation.Configuration;
// import org.springframework.http.MediaType;
// import org.springframework.security.config.annotation.web.builders.HttpSecurity;
// import org.springframework.security.web.SecurityFilterChain;
// import org.springframework.test.web.servlet.MockMvc;

// import java.time.LocalDate;
// import java.util.Arrays;
// import java.util.Collections;

// import static org.mockito.ArgumentMatchers.any;
// import static org.mockito.ArgumentMatchers.eq;
// import static org.mockito.Mockito.*;
// import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
// import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
// import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;


// @WebMvcTest(PacienteController.class)
// public class PacienteControllerTest {

//     @MockBean
//     private JwtService jwtService;

//     @Autowired
//     private MockMvc mockMvc;

//     @MockBean
//     private PacienteService pacienteService;

//     @MockBean
//     private TicketService ticketService;

//     @MockBean
//     private BitacoraService bitacoraService;

//     private ObjectMapper objectMapper;

//     @BeforeEach
//     public void setup() {
//         objectMapper = new ObjectMapper();
//     }

//     @Test
    
//     public void savePaciente_ValidData_ReturnsCreated() throws Exception {
//         Paciente paciente = new Paciente();
//         paciente.setRut("12345678-9");
//         paciente.setEstado(0);
//         paciente.setNombres("Juan");
//         paciente.setApellidos("Perez");
//         paciente.setFechaNacimiento(LocalDate.of(1990, 1, 1));
//         paciente.setSexo(0);
//         paciente.setTelefono("12345678");
//         paciente.setCorreo("juan.perez@example.com");
//         paciente.setDiagnosticos(Arrays.asList("C10", "D34"));
//         paciente.setTickets(Collections.emptyList());
//         paciente.setSolicitudes(Collections.emptyList());
//         paciente.setHistoria(Arrays.asList("Consulta inicial"));
//         paciente.setEtapa(2);
//         paciente.setGes(1);
//         paciente.setBitacora(Collections.emptyList());

//         when(pacienteService.findByRut(eq("12345678-9"))).thenReturn(null);
//         when(pacienteService.save(any(Paciente.class))).thenReturn(paciente);
//         System.out.println("prueba");

        
//         mockMvc.perform(post("/api/pacientes") /*api/pacientes*/
//                 .contentType(MediaType.APPLICATION_JSON)
//                 .content(objectMapper.writeValueAsString(paciente)))
//                 .andExpect(status().isCreated())
//                 .andExpect(content().string("Paciente creado exitosamente."));
                
//         System.out.println("paciente creado");
         
//         verify(pacienteService, times(1)).findByRut("12345678-9");
//         verify(pacienteService, times(1)).save(any(Paciente.class));
        
//         System.out.println("paciente se encontro");
//     }

//     // Configuracion de seguridad
//     @Configuration
//     static class TestSecurityConfig {
//         @SuppressWarnings("removal")
//         @Bean
//         public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
//             http.csrf().disable();  // Deshabilitar CSRF (solamente en el testing)
//             return http.build();
//         }
//     }
// }
