package com.venato.sigo_backend.Controllers;

import java.util.List;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.venato.sigo_backend.DTO.ApiResponse;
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
@RequestMapping("/api/v2/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final PacienteService pacienteService;
    private final TicketService ticketService;
    private final SolicitudService solicitudService;
    private final SolicitudController solicitudController;  
    private final UserService userService;

    // Crear nuevo ticket
    @PostMapping
    public ResponseEntity<?> createTicket(@Valid @RequestBody Ticket ticket) {

        // Verificar si el rutPaciente existe
        Paciente paciente = pacienteService.findByRut(ticket.getRutPaciente());
        if (paciente == null) {
            throw new NotFoundException("El paciente con RUT " + ticket.getRutPaciente() + " no fue encontrado.");
        }

        // Verificar el estado del paciente
        if (paciente.getEstado() == 1) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("No se puede guardar el ticket porque el paciente se encuentra fallecido.");
        }

        if (ticket.getRutTratante() != null && !ticket.getRutTratante().isEmpty()) {
            userService.asignarPaciente(ticket.getRutTratante(), ticket.getRutPaciente());
        }

        // Guardar el ticket
        Ticket savedTicket = ticketService.save(ticket);

        // Actualizar el paciente
        paciente.getTickets().add(savedTicket.getId());
        pacienteService.save(paciente);

        // Retorna el ticket como respuesta
        return new ResponseEntity<>(new ApiResponse("Ticket creado exitosamente", savedTicket), HttpStatus.CREATED);
    }

    // Crear varios tickets
    @PostMapping("/saveAll")
    public ResponseEntity<String> saveAll(@Valid @RequestBody List<Ticket> tickets) {

        for (Ticket ticket : tickets) {
            // Verificar si el rutPaciente existe
            Paciente paciente = pacienteService.findByRut(ticket.getRutPaciente());
            if (paciente == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Paciente con RUT " + ticket.getRutPaciente() + " no existe.");
            }

            // Guardar el ticket
            ticketService.save(ticket);

            // Actualizar el paciente
            paciente.getTickets().add(ticket.getId());
            pacienteService.save(paciente);
        }

        return new ResponseEntity<>("Tickets creados exitosamente y datos del paciente actualizados.",
                HttpStatus.CREATED);
    }

    // Obtener todos los tickets
    @GetMapping
    public ResponseEntity<List<Ticket>> getAllTickets() {
        List<Ticket> tickets = ticketService.findAll();
        return new ResponseEntity<>(tickets, HttpStatus.OK);
    }

    // Obtener tickets por rut
    @GetMapping("/{rut}")
    public ResponseEntity<List<Ticket>> findByRut(@PathVariable String rut) {
        Paciente existingPaciente = pacienteService.findByRut(rut);

        if (existingPaciente == null) {
            throw new NotFoundException("El paciente con RUT " + rut + " no fue encontrado.");
        }

        List<Ticket> tickets = ticketService.findByRut(rut);
        if (tickets == null || tickets.isEmpty()) {
            throw new NotFoundException("No se encontraron tickets para el paciente con RUT " + rut);
        }
        return new ResponseEntity<>(tickets, HttpStatus.OK);
    }

    // Obtener ticket por id
    @GetMapping("/id/{id}")
    public ResponseEntity<Ticket> findById(@PathVariable String id) {
        Ticket ticket = ticketService.findById(id);
        if (ticket == null) {
            throw new NotFoundException("No se encontró el ticket con id " + id);
        } 
        return new ResponseEntity<>(ticket, HttpStatus.OK);
    }

    // Obtener tickets de un medico tratante
    @GetMapping("/medico/{rut}")
    public ResponseEntity<List<Ticket>> findByRutTratante(@PathVariable String rut) {
        List<Ticket> tickets = ticketService.findByRutTratante(rut);
        return new ResponseEntity<>(tickets, HttpStatus.OK);
    }

    @GetMapping("/solicitud/{solicitudId}")
    public ResponseEntity<Ticket> findBySolicitudId(@PathVariable String solicitudId) {
        Ticket ticket = ticketService.findBySolicitudId(solicitudId);
        if (ticket == null) {
            throw new NotFoundException("No se encontró el ticket con la solicitud id " + solicitudId);
        }
        return new ResponseEntity<>(ticket, HttpStatus.OK);
    }

    // Obtener tickets por unidad
    @GetMapping("/estadisticas/unidad")
    public ResponseEntity<Map<String, Long>> countTicketsByUnidad(@RequestParam(defaultValue = "#{T(java.time.Year).now().getValue()}") int year) {
        Map<String, Long> ticketsByUnidad = ticketService.countTicketsByUnidad(year);
        return new ResponseEntity<>(ticketsByUnidad, HttpStatus.OK);
    }

    // Actualizar ticket por id
    @PutMapping("/{id}")
    public ResponseEntity<?> updateTicket(@PathVariable String id, @RequestBody Map<String, Object> updates) {
        Ticket existingTicket = ticketService.findById(id);

        if (existingTicket == null) {
            throw new NotFoundException("No se encontró el ticket con id " + id);
        }
        if(updates.containsKey("rutTratante") && updates.get("rutTratante") != null && !existingTicket.getRutTratante().isEmpty()){
            userService.desasignarPaciente(existingTicket.getRutTratante(), existingTicket.getRutPaciente());
            userService.asignarPaciente((String) updates.get("rutTratante"), existingTicket.getRutPaciente());
        }else if(updates.containsKey("rutTratante") && updates.get("rutTratante") != null && existingTicket.getRutTratante().isEmpty()){
            userService.asignarPaciente((String) updates.get("rutTratante"), existingTicket.getRutPaciente());
        }
        Ticket ticketUpdated = ticketService.updateById(id, updates);
        return new ResponseEntity<>(new ApiResponse("Ticket actualizado exitosamente.", ticketUpdated), HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteById(@PathVariable String id) {
        Ticket existingTicket = ticketService.findById(id);
        if (existingTicket == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Ticket no encontrado con id " + id);
        }

        // Verificar si el rutPaciente está asociado al ticket y actualizar la lista de tickets del paciente
        Paciente paciente = pacienteService.findByRut(existingTicket.getRutPaciente());
        if (paciente != null) {
            List<String> ticketsPaciente = paciente.getTickets();
            if (ticketsPaciente != null) {
                ticketsPaciente.removeIf(ticketId -> ticketId.equals(existingTicket.getId()));
                paciente.setTickets(ticketsPaciente);
                pacienteService.save(paciente);
            }
        }

        // Eliminar solicitudes asociadas al ticket (si existen)
        List<Solicitud> existingSolicitudes = solicitudService.findByTicketId(id);

        if (existingTicket != null) {
            for (Solicitud solicitud : existingSolicitudes) {
                solicitudController.deleteById(solicitud.getId());
            }
        }
        

        ticketService.deleteById(id);
        return ResponseEntity.status(HttpStatus.OK).body("Ticket eliminado correctamente y paciente actualizado.");
    }

    @GetMapping("/upcoming/{rutTratante}")
    public List<Ticket> getUpcomingTickets(@PathVariable String rutTratante) {
        return ticketService.getUpcomingTickets(rutTratante);
    }
}
