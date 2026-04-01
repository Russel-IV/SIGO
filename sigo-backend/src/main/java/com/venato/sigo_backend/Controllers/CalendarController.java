package com.venato.sigo_backend.Controllers;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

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
import com.venato.sigo_backend.Entities.Calendar;
import com.venato.sigo_backend.Entities.Paciente;
import com.venato.sigo_backend.Exceptions.NotFoundException;
import com.venato.sigo_backend.Services.CalendarService;
import com.venato.sigo_backend.Services.PacienteService;

import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/calendar")
@RequiredArgsConstructor
public class CalendarController {

    private final CalendarService calendarService;
    private final PacienteService pacienteService;

    // Crear un nuevo evento en el calendario
    @PostMapping
    public ResponseEntity<?> save(@RequestBody Calendar calendar) {

        // Verificar si el rutPaciente existe
        Paciente paciente = pacienteService.findByRut(calendar.getRutPaciente());
        if (paciente != null) {
            // Guardar la bitácora
            Calendar savedCalendar = calendarService.save(calendar);

            // Actualizar el paciente
            List<String> calendarsPaciente = Optional.ofNullable(paciente.getCalendar()).orElse(new ArrayList<>());
            calendarsPaciente.add(savedCalendar.getId());
            paciente.setCalendar(calendarsPaciente); // Este método debe aceptar una List<String>
            pacienteService.save(paciente);

            return new ResponseEntity<>(new ApiResponse("Evento creado exitosamente con rut", savedCalendar), HttpStatus.CREATED);
        }

        // Guardar la bitácora
        Calendar savedCalendar = calendarService.save(calendar);

        return new ResponseEntity<>(new ApiResponse("Evento creado exitosamente sin rut", savedCalendar), HttpStatus.CREATED);
    }

    // obtener lista de todos los eventos
    @GetMapping
    public ResponseEntity<List<Calendar>> findAll() {
        List<Calendar> calendars = calendarService.findAll();
        return new ResponseEntity<>(calendars, HttpStatus.OK);
    }

    // obtener lista de todos los eventos asociados a un rut
    @GetMapping("/{rut}")
    public ResponseEntity<List<Calendar>> findByRut(@PathVariable String rut) {
        List<Calendar> calendars = calendarService.findByRut(rut);
        if (calendars == null || calendars.isEmpty()) {
            throw new NotFoundException("No se encontraron eventos asociados al medico con RUT " + rut);
        }
        return new ResponseEntity<>(calendars, HttpStatus.OK);
    }

    // obtener lista de todos los eventos del ultimo mes asociadas a un rut
    @GetMapping("/lastDays/{rut}")
    public ResponseEntity<List<Calendar>> getLastMonthCalendarsByRut(@PathVariable String rut, @RequestParam(defaultValue = "30") int days) {
        Paciente paciente = pacienteService.findByRut(rut);
        if (paciente == null) {
            throw new NotFoundException("El paciente con RUT " + rut + " no fue encontrado.");
        }
        List<Calendar> calendars = calendarService.findByRutAndLastMonth(rut, days);
        if (calendars == null || calendars.isEmpty()) {
            throw new NotFoundException("No se encontraron eventos asociados al paciente con RUT " + rut); 
        }
        return new ResponseEntity<>(calendars, HttpStatus.OK);
    }

    @GetMapping("/upcoming/{rutTratante}")
    public List<Calendar> getUpcomingEvents(@PathVariable String rutTratante) {
        return calendarService.getUpcomingEvents(rutTratante);
    }

    // Actualizar un evento
    @PutMapping("/{id}")
    public ResponseEntity<?> updateCalendar(@PathVariable String id, @RequestBody Map<String, Object> updates) {
        Calendar existingCalendar = calendarService.findById(id);

        if (existingCalendar == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Evento no encontrado.");
        }

        Calendar calendarUpdated = calendarService.updateById(id, updates);
        return new ResponseEntity<>(new ApiResponse("Evento actualizado exitosamente.", calendarUpdated),
                HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteById(@PathVariable String id) {
        Calendar existingCalendar = calendarService.findById(id);
        if (existingCalendar == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Evento no encontrado con id " + id);
        }

        // Verificar si el rutPaciente está asociado a un evento y actualizar la lista
        // de
        // evento del paciente
        Paciente paciente = pacienteService.findByRut(existingCalendar.getRutPaciente());
        if (paciente != null) {
            List<String> calendarsPaciente = paciente.getCalendar();
            if (calendarsPaciente != null) {
                calendarsPaciente.removeIf(calendarId -> calendarId.equals(existingCalendar.getId()));
                paciente.setCalendar(calendarsPaciente);
                pacienteService.save(paciente);
            }
        }

        // eliminar evento
        calendarService.deleteById(id);
        return ResponseEntity.status(HttpStatus.OK).body("Evento eliminado correctamente.");
    }
}
