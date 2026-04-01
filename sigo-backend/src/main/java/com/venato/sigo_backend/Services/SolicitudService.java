package com.venato.sigo_backend.Services;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.venato.sigo_backend.Entities.Solicitud;
import com.venato.sigo_backend.Repositories.SolicitudRepository;


import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SolicitudService {

    private final SolicitudRepository solicitudRepository;

    public Solicitud save(Solicitud solicitud){
        return solicitudRepository.save(solicitud);
    }

    public List<Solicitud> findAll(){
        return solicitudRepository.findAll();
    }

    public List<Solicitud> findByRut(String rut) {
        return solicitudRepository.findByRut(rut);
    } 

    public Solicitud findById(String id) {
        return solicitudRepository.findById(id);
    } 

    public List<Solicitud> findByTicketId(String id) {
        return solicitudRepository.findByTicketId(id);
    }

    //Para obtener solicitudes entre ciertas fechas
    public List<Solicitud> findSolicitudesByDate(LocalDate DateStart, LocalDate DateEnd) {
        return solicitudRepository.findByDate(DateStart, DateEnd);
    }

    // metodo para obtener solicitudes por rut tratante
    public List<Solicitud> findByRutTratante(String rut) {
        return solicitudRepository.findByRutTratante(rut);
    }

    public List<Solicitud> findSolicitudesPacientesAsignados(String rutTratante, List<String> pacientesAsignados)
    {
        return solicitudRepository.findSolicitudesPacientesAsignados(rutTratante, pacientesAsignados);
    }

    public Solicitud updateById(String id, Map<String, Object> updates){
        solicitudRepository.updateById(id, updates);
        return solicitudRepository.findById(id);
    }


    public void deleteById(String id){
        solicitudRepository.deleteById(id);
    }

    public List<Solicitud> getUpcomingSolicitudes(String rutTratante) {
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        LocalDateTime endOfThreeDaysLater = LocalDate.now().plusDays(3).atTime(23, 59, 59);
        return solicitudRepository.findSolicitudesBetweenDatesAndRut(startOfToday, endOfThreeDaysLater, rutTratante);
    }

    public Map<String, Object> getGesStatsForYear(int year) {
    List<Solicitud> solicitudes = solicitudRepository.findGesByYear(year);
    List<Solicitud> completedSolicitudes = solicitudRepository.findSolicitudesCompletadas(year);
    List<Solicitud> expiredSolicitudes = solicitudRepository.findSolicitudesVencidas(year);
    List<Solicitud> pendienteSolicitudes = solicitudRepository.findSolicitudesPendientes(year);

    int totalGes = solicitudes.size();
    int completedGes = completedSolicitudes.size();
    int expiredGes = expiredSolicitudes.size();
    int pendienteGes = pendienteSolicitudes.size();

    // Crear un mapa para estadísticas anuales
    Map<String, Integer> stats = new HashMap<>();
    stats.put("total", totalGes);
    stats.put("completed", completedGes);
    stats.put("expired", expiredGes);
    stats.put("pendiente", pendienteGes);

    // Crear un mapa para las estadísticas mensuales
    Map<String, MesEstadisticasDTO> monthlyStats = new HashMap<>();

    // Inicializar el mapa con los nombres de los meses
    for (int i = 1; i <= 12; i++) {
        monthlyStats.put(getMonthName(i), new MesEstadisticasDTO());
    }

    // Rellenar estadísticas completadas por mes
    for (Solicitud solicitud : completedSolicitudes) {
        int month = solicitud.getFechaSolicitud().getMonthValue();
        MesEstadisticasDTO mesStats = monthlyStats.get(getMonthName(month));
        mesStats.incrementCompleted();
        mesStats.incrementTotal();
    }

    // Rellenar estadísticas vencidas por mes
    for (Solicitud solicitud : expiredSolicitudes) {
        int month = solicitud.getFechaSolicitud().getMonthValue();
        MesEstadisticasDTO mesStats = monthlyStats.get(getMonthName(month));
        mesStats.incrementExpired();
        mesStats.incrementTotal();
    }

    // Rellenar estadísticas pendientes por mes
    for (Solicitud solicitud : pendienteSolicitudes) {
        int month = solicitud.getFechaSolicitud().getMonthValue();
        MesEstadisticasDTO mesStats = monthlyStats.get(getMonthName(month));
        mesStats.incrementPendiente();
        mesStats.incrementTotal();
    }

    // Crear un mapa de respuesta que contenga estadísticas anuales y mensuales
    Map<String, Object> response = new HashMap<>();
    response.put("annual", stats);
    response.put("monthly", monthlyStats);

    return response;
}

// Método auxiliar para obtener el nombre del mes
private String getMonthName(int month) {
    return Month.of(month).getDisplayName(TextStyle.FULL, new Locale("es", "ES"));
}
}
