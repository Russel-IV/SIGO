// package com.venato.sigo_backend.Controllers;

// import com.venato.sigo_backend.Entities.Paciente;
// import com.venato.sigo_backend.Services.PacienteService;
// import org.junit.jupiter.api.BeforeEach;
// import org.junit.jupiter.api.Test;
// import org.mockito.InjectMocks;
// import org.mockito.Mock;
// import org.mockito.MockitoAnnotations;
// import org.springframework.boot.test.mock.mockito.MockBean;
// import org.springframework.context.annotation.Bean;
// import org.springframework.context.annotation.Configuration;
// import org.springframework.http.MediaType;
// import org.springframework.security.config.annotation.web.builders.HttpSecurity;
// import org.springframework.security.web.SecurityFilterChain;
// import org.springframework.test.web.servlet.MockMvc;
// import org.springframework.test.web.servlet.setup.MockMvcBuilders;

// import static org.mockito.ArgumentMatchers.any;
// import static org.mockito.Mockito.*;
// import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
// import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// import com.fasterxml.jackson.databind.ObjectMapper; // Asegúrate de importar esto

// import java.time.LocalDate;
// import java.util.Arrays;
// import java.util.Collections;

// import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;


// public class PacienteControllerPruebaTest {

//     private MockMvc mockMvc;

//     @Mock
//     private PacienteService pacienteService;

//     @InjectMocks
//     private PacienteControllerPrueba pacienteController;

//     @MockBean
//     private ObjectMapper objectMapper; // Inyectar ObjectMapper

//     @BeforeEach
//     public void setUp() {
//         MockitoAnnotations.openMocks(this);
//         mockMvc = MockMvcBuilders.standaloneSetup(pacienteController).build();
//         objectMapper = new ObjectMapper();
//     }


//     //Testing Crear un nuevo Paciente
//     @Test
//     public void createPaciente_ValidData_ReturnsCreated() throws Exception {
//         // Preparar datos de prueba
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

//         // Configurar el comportamiento del servicio
//         when(pacienteService.findByRut("12345678-9")).thenReturn(null);
//         when(pacienteService.save(any(Paciente.class))).thenReturn(paciente);


//         // JSON simulado que se enviará en la solicitud
//         // String jsonPaciente = objectMapper.writeValueAsString(paciente); (Error fecha se reconstruye como dd/mm/yyyy)
//         // System.out.println(jsonPaciente);

//         // Simulación del JSON que se envía al controlador
//         String pacienteJson = """
//         {
//             "rut": "12345678-9",
//             "estado": 0,
//             "nombres": "Juan",
//             "apellidos": "Perez",
//             "fechaNacimiento": "1990-01-01", 
//             "sexo": 0,
//             "telefono": [12345678, 87654321],
//             "correo": "juan.perez@example.com",
//             "diagnosticos": ["C10", "D34"],
//             "tickets": [],
//             "solicitudes": [],
//             "historia": ["Consulta inicial"],
//             "etapa": "Tratamiento",
//             "ges": 1,
//             "bitacora": []
//         }
//         """;


//         // Ejecutar la solicitud POST
//         mockMvc.perform(post("/api/pacientes")
//                 .contentType(MediaType.APPLICATION_JSON)
//                 .content(pacienteJson))
//                 .andExpect(status().isCreated())
//                 .andExpect(jsonPath("$.mensaje").value("Paciente creado exitosamente"))
//                 .andExpect(jsonPath("$.data.rut").value("12345678-9"));

//         // Verificar que el método save fue llamado
//         verify(pacienteService).save(any(Paciente.class));
//     }
    
//     //Testing intentar Crear un Paciente ya existente (mismo rut)
//     @Test
//     public void createPaciente_PacienteYaExiste_RetornaConflict() throws Exception {
//         // Preparar datos de prueba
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

//         // Simular que el paciente ya existe
//         when(pacienteService.findByRut("12345678-9")).thenReturn(paciente);

//         // Simulación del JSON que se envía al controlador
//         String pacienteJson = """
//         {
//             "rut": "12345678-9",
//             "estado": 0,
//             "nombres": "Juan",
//             "apellidos": "Perez",
//             "fechaNacimiento": "1990-01-01",
//             "sexo": 0,
//             "telefono": [12345678, 87654321],
//             "correo": "juan.perez@example.com",
//             "diagnosticos": ["C10", "D34"],
//             "tickets": [],
//             "solicitudes": [],
//             "historia": ["Consulta inicial"],
//             "etapa": "Tratamiento",
//             "ges": 1,
//             "bitacora": []
//         }
//         """;

//         // Ejecutar la solicitud POST
//         mockMvc.perform(post("/api/pacientes")
//                 .contentType(MediaType.APPLICATION_JSON)
//                 .content(pacienteJson))
//                 .andExpect(status().isConflict())  // Verificamos que retorne 409 Conflict
//                 .andExpect(jsonPath("$.mensaje").value("El paciente con RUT 12345678-9 ya existe."));
//     }





//     // Clase de configuración de seguridad solo para las pruebas
//     @Configuration
//     static class TestSecurityConfig {
//         @SuppressWarnings("removal")
//         @Bean
//         public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
//             http.csrf().disable();  // Deshabilitar CSRF en las pruebas
//             return http.build();
//         }
//     }
// }
