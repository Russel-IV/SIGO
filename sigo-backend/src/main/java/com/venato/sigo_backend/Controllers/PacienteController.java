package com.venato.sigo_backend.Controllers;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.venato.sigo_backend.DTO.ApiResponse;
import com.venato.sigo_backend.Entities.Bitacora;
import com.venato.sigo_backend.Entities.Calendar;
import com.venato.sigo_backend.Entities.Paciente;
import com.venato.sigo_backend.Entities.Solicitud;
import com.venato.sigo_backend.Entities.Ticket;
import com.venato.sigo_backend.Exceptions.NotFoundException;
import com.venato.sigo_backend.Exceptions.PacienteAlreadyExistsException;
import com.venato.sigo_backend.Services.BitacoraService;
import com.venato.sigo_backend.Services.CalendarService;
import com.venato.sigo_backend.Services.PacienteService;
import com.venato.sigo_backend.Services.SolicitudService;
import com.venato.sigo_backend.Services.TicketService;
import com.venato.sigo_backend.Services.UserService;

import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/pacientes")
@RequiredArgsConstructor
@Validated
public class PacienteController {

    private final PacienteService pacienteService;
    private final TicketService ticketService;
    private final SolicitudService solicitudService;
    private final BitacoraService bitacoraService;
    private final CalendarService calendarService;
    private final UserService userService;

    // Crear nuevo paciente
    @PostMapping
    public ResponseEntity<?> createPaciente(@Valid @RequestBody Paciente paciente) {
        // Verificar si el paciente ya existe
        Paciente existingPaciente = pacienteService.findByRut(paciente.getRut());
        if (existingPaciente != null) {
            throw new PacienteAlreadyExistsException("El paciente con RUT " + paciente.getRut() + " ya existe.");
        }
        Paciente newPaciente = pacienteService.save(paciente);
        return new ResponseEntity<>(new ApiResponse("Paciente creado exitosamente", newPaciente), HttpStatus.CREATED);
    }

    // Obtener paciente segun rol del usuario (ADMIN, MEDICO, LECTOR)
    @PostMapping("/buscar-pacientes")
    public ResponseEntity<List<Paciente>> getPacientesByRole( @RequestBody(required = false) List<String> ruts, @RequestParam String rol) { 
        List<Paciente> pacientes;

        if ("ADMIN".equals(rol) || "LECTOR".equals(rol)) {
            pacientes = pacienteService.findAll();
        } else if ("MEDICO".equals(rol) && ruts != null) {
            pacientes = pacienteService.findListByRuts(ruts);
        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build(); // 403 Prohibido
        }

        return new ResponseEntity<>(pacientes, HttpStatus.OK);
    }

    // Crear varios pacientes a la vez pasando una lista de estos
    @PostMapping("/saveAll")
    public void saveAll(@Valid @RequestBody List<Paciente> pacientes) {
        pacienteService.saveAll(pacientes);
    }

    // Obtener todos los pacientes
    @GetMapping
    public ResponseEntity<List<Paciente>> getAllPacientes() {
        List<Paciente> pacientes = pacienteService.findAll();
        return new ResponseEntity<>(pacientes, HttpStatus.OK);
    }
    
    // Obtener todos los pacientes con paginacion
    @GetMapping("/page")
    public ResponseEntity<Page<Paciente>> findPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageRequest pageable = PageRequest.of(page, size);
        Page<Paciente> pacientes = pacienteService.findPage(pageable);
        return new ResponseEntity<>(pacientes, HttpStatus.OK);
    }

    // Obtener paciente por ID
    @GetMapping("/id/{id}")
    public ResponseEntity<Paciente> getPacienteById(@PathVariable String id) {
        Paciente paciente = pacienteService.findById(id);
        if (paciente == null) {
            throw new NotFoundException("El paciente con ID " + id + " no fue encontrado.");
        }
        return new ResponseEntity<>(paciente, HttpStatus.OK);
    }


    // Obtener paciente por RUT
    @GetMapping("/{rut}")
    public ResponseEntity<Paciente> getPacienteByRut(@PathVariable String rut) {
        Paciente paciente = pacienteService.findByRut(rut);
        if (paciente == null) {
            throw new NotFoundException("El paciente con RUT " + rut + " no fue encontrado.");
        }
        return new ResponseEntity<>(paciente, HttpStatus.OK);
    }

    // Contar pacientes por etapa
    @GetMapping("/estadisticas/etapa")
    public ResponseEntity<Map<String, Long>> getCantidadPacientesPorEtapa() {
        Map<String, Long> pacientesPorEtapa = pacienteService.countPacientesByEtapa();
        if (pacientesPorEtapa.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(pacientesPorEtapa);
    }

    // Endpoint para obtener la cantidad de pacientes vivos y fallecidos
    @GetMapping("/estadisticas/estado")
    public ResponseEntity<Map<String, Long>> countPacientesByEstado() {
        Map<String, Long> counts = pacienteService.countPacientesByEstado();
        if (counts.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(counts);
    }

 

    @GetMapping("/data-ultimo-anio")
    public ResponseEntity<Map<String, Object>> getDataUltimoAnio(@RequestParam(defaultValue = "#{T(java.time.Year).now().getValue()}") int ano) {
        Map<String, Object> response = pacienteService.getDataUltimoAnio(ano);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/estadisticas/diagnostico")
    public Map<String, Object> getDataPorDiagnostico(
            @RequestParam(defaultValue = "#{T(java.time.Year).now().getValue()}") int ano, 
            @RequestParam String diagnostico) {
        return pacienteService.getDataPorDiagnostico(ano, diagnostico);
    }

    // Actualizar paciente por RUT
    @PutMapping("/{rut}")
    public ResponseEntity<?> updatePaciente(@PathVariable String rut, @Valid @RequestBody Map<String, Object> updates) {
        Paciente existingPaciente = pacienteService.findByRut(rut);

        if (existingPaciente == null) {
            throw new NotFoundException("El paciente con RUT " + rut + " no fue encontrado.");
        }

        Paciente pacienteUpdated = pacienteService.updateByRut(rut, updates);
        return new ResponseEntity<>(new ApiResponse("Paciente actualizado exitosamente.", pacienteUpdated), HttpStatus.CREATED);
    }

    // Eliminar paciente por RUT
    @DeleteMapping("/{rut}")
    public ResponseEntity<String> deleteByRut(@PathVariable String rut) {
        Paciente existingPaciente = pacienteService.findByRut(rut);

        if (existingPaciente == null) {
            throw new NotFoundException("El paciente con RUT " + rut + " no fue encontrado.");
        }
    
        pacienteService.deleteByRut(rut);

        List<Ticket> existingTicket = ticketService.findByRut(rut);

        if (existingTicket != null && !existingTicket.isEmpty()) {
            for (Ticket ticket : existingTicket) {
                ticketService.deleteById(ticket.getId());
                if(ticket.getRutTratante() != null && !ticket.getRutTratante().isEmpty()){
                    userService.desasignarPaciente(ticket.getRutTratante(), ticket.getRutPaciente());
                }
            }
        }

        List<Solicitud> existingSolicitud = solicitudService.findByRut(rut);

        if (existingSolicitud != null && !existingSolicitud.isEmpty()) {
            for (Solicitud solicitud : existingSolicitud) {
                solicitudService.deleteById(solicitud.getId());
            }
        }

        List<Bitacora> existingBitacora = bitacoraService.findByRut(rut);

        if (existingBitacora != null && !existingBitacora.isEmpty()) {
            for (Bitacora bitacora : existingBitacora) {
                bitacoraService.deleteById(bitacora.getId());
            }
        }

        List<Calendar> existingCalendar = calendarService.findByRut(rut);

        if (existingCalendar != null && !existingCalendar.isEmpty()) {
            for (Calendar calendar : existingCalendar) {
                calendarService.deleteById(calendar.getId());
            }
        }

        return ResponseEntity.status(HttpStatus.OK).body("Paciente eliminado correctamente.");

    }

}