package com.venato.sigo_backend.Services;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.venato.sigo_backend.Entities.Calendar;
import com.venato.sigo_backend.Repositories.CalendarRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CalendarService {

    private final CalendarRepository calendarRepository;

    public Calendar save(Calendar calendar){
        return calendarRepository.save(calendar);
    }

    public List<Calendar> findAll(){
        return calendarRepository.findAll();
    }

    public List<Calendar> findByRut(String rutTrantante) {
        return calendarRepository.findByRut(rutTrantante);
    } 
    public Calendar updateById(String id, Map<String, Object> updates){
        calendarRepository.updateById(id, updates);
        return calendarRepository.findById(id);
    }

    public Calendar findById(String id) {
        return calendarRepository.findById(id);
    } 

    public List<Calendar> findByRutAndLastMonth(String rutPaciente, int days) {
        return calendarRepository.findByRutAndLastMonth(rutPaciente, days);
    }

    public void deleteById(String id){
        calendarRepository.deleteById(id);
    }

    public List<Calendar> getUpcomingEvents(String rutTratante) {
    LocalDateTime startOfToday = LocalDate.now().atStartOfDay(); 
    LocalDateTime endOfThreeDaysLater = LocalDate.now().plusDays(3).atTime(23, 59, 59);
    return calendarRepository.findEventsBetweenDatesAndRut(startOfToday, endOfThreeDaysLater, rutTratante);
    }
}
