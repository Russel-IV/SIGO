package com.venato.sigo_backend.Controllers;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.venato.sigo_backend.DTO.ApiResponse;
import com.venato.sigo_backend.DTO.UserDTO;
import com.venato.sigo_backend.Entities.Paciente;
import com.venato.sigo_backend.Entities.Solicitud;
import com.venato.sigo_backend.Entities.Ticket;
import com.venato.sigo_backend.Exceptions.NotFoundException;
import com.venato.sigo_backend.Services.PacienteService;
import com.venato.sigo_backend.Services.SolicitudService;
import com.venato.sigo_backend.Services.TicketService;
import com.venato.sigo_backend.Services.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/v3/solicitudes")
@RequiredArgsConstructor
public class SolicitudController {

    private final PacienteService pacienteService;
    private final TicketService ticketService;
    private final SolicitudService solicitudService;
    private final UserService userService;

    // Crear nueva solicitud
    @PostMapping
    public ResponseEntity<?> createSolicitud(@Valid @RequestBody Solicitud solicitud) {
        // Verificar si el rutPaciente existe
        Paciente paciente = pacienteService.findByRut(solicitud.getRutPaciente());
        if (paciente == null) {
            throw new NotFoundException("El paciente con RUT " + solicitud.getRutPaciente() + " no fue encontrado.");
        }

        if (solicitud.getRutTratante() != "" && solicitud.getRutTratante() != null) {
            UserDTO user = userService.findMedicoByRut(solicitud.getRutTratante());

            if (user == null) {
                throw new NotFoundException("El médico con RUT " + solicitud.getRutTratante() + " no fue encontrado.");
            }
        }
        if (solicitud.getAmbulatorio() == 0) {
            // Verificar si el ticket existe
            Ticket ticket = ticketService.findById(solicitud.getTicketId());
            if (ticket == null) {
                throw new NotFoundException("Ticket con ID " + solicitud.getTicketId() + " no existe.");
            }

            // Guardar la solicitud
            solicitudService.save(solicitud);

            // Actualizar el ticket
            ticket.getSolicitudes().add(solicitud.getId());
            ticketService.save(ticket);
        } else {
            // Guardar la solicitud
            solicitudService.save(solicitud);
        }

        // Actualizar el paciente
        paciente.getSolicitudes().add(solicitud.getId());
        pacienteService.save(paciente);

        return new ResponseEntity<>(new ApiResponse("Solicitud creado exitosamente", solicitud), HttpStatus.CREATED);

    }
    // Obtener solicitudes por rut de tratante

    // crear varias solicitudes
    @PostMapping("/saveAll")
    public ResponseEntity<String> saveAll(@Valid @RequestBody List<Solicitud> solicitudes) {
        for (Solicitud solicitud : solicitudes) {
            // Verificar si el rutPaciente existe
            Paciente paciente = pacienteService.findByRut(solicitud.getRutPaciente());
            if (paciente == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("Paciente con RUT " + solicitud.getRutPaciente() + " no existe.");
            }

            // Verificar si el ticket existe
            Ticket ticket = ticketService.findById(solicitud.getTicketId());
            if (ticket == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("Ticket con ID " + solicitud.getTicketId() + " no existe.");
            }

            // Guardar la solicitud
            solicitudService.save(solicitud);

            // Actualizar el paciente
            List<String> solicitudesPaciente = Optional.ofNullable(paciente.getSolicitudes())
                    .orElse(new ArrayList<>());
            solicitudesPaciente.add(solicitud.getId());
            paciente.setSolicitudes(solicitudesPaciente);
            pacienteService.save(paciente);

            // Actualizar el ticket
            List<String> solicitudesTicket = Optional.ofNullable(ticket.getSolicitudes())
                    .orElse(new ArrayList<>());
            solicitudesTicket.add(solicitud.getId());
            ticket.setSolicitudes(solicitudesTicket);
            ticketService.save(ticket);
        }

        return new ResponseEntity<>("Solicitudes creadas exitosamente y datos actualizados.", HttpStatus.CREATED);

    }
    // Obtener lista de solicitudes asignadas a un medico tratante mediante el rut del medico
    @GetMapping("/medico/{rut}")
    public ResponseEntity<List<Solicitud>> findByRutTratante(@PathVariable String rut) {
        List<Solicitud> solicitudes = solicitudService.findByRutTratante(rut);
        return new ResponseEntity<>(solicitudes, HttpStatus.OK);
    }

    // Obtener lista de solicitudes asignadas a un medico tratante mediante el rut del medico
    @PostMapping("/medico/{rut}/pacientes")
    public ResponseEntity<List<Solicitud>> findSolicitudesPacientesAsignados(@PathVariable String rut,
            @RequestBody List<String> pacientesAsignados) {
        List<Solicitud> solicitudes = solicitudService.findSolicitudesPacientesAsignados(rut, pacientesAsignados);
        return new ResponseEntity<>(solicitudes, HttpStatus.OK);
    }

    // Obtener todas las solicitudes
    @GetMapping
    public ResponseEntity<List<Solicitud>> findAll() {
        List<Solicitud> solicitudes = solicitudService.findAll();
        return new ResponseEntity<>(solicitudes, HttpStatus.OK);
    }

    // Obtener solicitudes por rut del paciente
    @GetMapping("/{rut}")
    public ResponseEntity<List<Solicitud>> findByRut(@PathVariable String rut) {
        Paciente existingPaciente = pacienteService.findByRut(rut);

        if (existingPaciente == null) {
            throw new NotFoundException("El paciente con RUT " + rut + " no fue encontrado.");
        }

        List<Solicitud> solicitudes = solicitudService.findByRut(rut);
        if (solicitudes == null || solicitudes.isEmpty()) {
            throw new NotFoundException("No se encontraron solicitudes para el paciente con RUT " + rut);
        }
        return new ResponseEntity<>(solicitudes, HttpStatus.OK);
    }

    // Obtener solicitud por su ID
    @GetMapping("/id/{id}")
    public ResponseEntity<Solicitud> findById(@PathVariable String id) {
        Solicitud solicitud = solicitudService.findById(id);
        if (solicitud == null) {
            throw new NotFoundException("No se encontró la solicitud con id " + id);
        }
        return new ResponseEntity<>(solicitud, HttpStatus.OK);
    }

    // Obtener lista de solicitudes asociada a un ticket mediante el ID del ticket
    @GetMapping("/tickets/{ticketId}")
    public ResponseEntity<List<Solicitud>> findByTicketId(@PathVariable String ticketId) {
        Ticket existingTicket = ticketService.findById(ticketId);

        if (existingTicket == null) {
            throw new NotFoundException("El ticket con ID " + ticketId + " no fue encontrado.");
        }

        List<Solicitud> solicitudes = solicitudService.findByTicketId(ticketId);
        if (solicitudes == null || solicitudes.isEmpty()) {
            throw new NotFoundException("No se encontraron solicitudes para el ticket con ID " + ticketId);
        }
        return new ResponseEntity<>(solicitudes, HttpStatus.OK);
    }

    // Actualizar solicitud por ID
    @PutMapping("/{id}")
    public ResponseEntity<?> updateSolicitud(@PathVariable String id, @RequestBody Map<String, Object> updates) {
        Solicitud existingSolicitud = solicitudService.findById(id);

        if (existingSolicitud == null) {
            throw new NotFoundException("No se encontró la solicitud con id " + id);
        }

        Solicitud solicitudUpdated = solicitudService.updateById(id, updates);
        return new ResponseEntity<>(new ApiResponse("Solicitud actualizada exitosamente.", solicitudUpdated), HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteById(@PathVariable String id) {
        Solicitud existingSolicitud = solicitudService.findById(id);
        if (existingSolicitud == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Solicitud no encontrado con id " + id);
        }

        // Obtener el paciente y el ticket asociados
        Paciente paciente = pacienteService.findByRut(existingSolicitud.getRutPaciente());
        Ticket ticket = ticketService.findById(existingSolicitud.getTicketId());

        // Actualizar el paciente
        if (paciente != null) {
            List<String> solicitudesPaciente = paciente.getSolicitudes();
            if (solicitudesPaciente != null) {
                solicitudesPaciente.remove(id);
                paciente.setSolicitudes(solicitudesPaciente);
                pacienteService.save(paciente);
            }
        }

        // Actualizar el ticket
        if (ticket != null) {
            List<String> solicitudesTicket = ticket.getSolicitudes();
            if (solicitudesTicket != null) {
                solicitudesTicket.remove(id);
                ticket.setSolicitudes(solicitudesTicket);
                ticketService.save(ticket);
            }
        }

        solicitudService.deleteById(id);
        return ResponseEntity.status(HttpStatus.OK).body("Solicitud eliminada correctamente.");
    }
    @GetMapping("/upcoming/{rutTratante}")
    public List<Solicitud> getUpcomingSolicitudes(@PathVariable String rutTratante) {
        return solicitudService.getUpcomingSolicitudes(rutTratante);
    }
}
