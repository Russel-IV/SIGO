package com.venato.sigo_backend.Services;

import java.util.List;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.stereotype.Service;
import com.venato.sigo_backend.Entities.Ticket;
import com.venato.sigo_backend.Repositories.TicketRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TicketService {

    private final TicketRepository ticketRepository;

    public Ticket save(Ticket ticket){
        return ticketRepository.save(ticket);
    }

    public List<Ticket> findAll(){
        return ticketRepository.findAll();
    }

    public List<Ticket> findByRut(String rut) {
        return ticketRepository.findByRut(rut);
    } 

    public Ticket findById(String id) {
        return ticketRepository.findById(id);
    }

    //Para obtener tickets entre ciertas fechas
    public List<Ticket> findTicketsByDate(LocalDate DateStart, LocalDate DateEnd) {
        return ticketRepository.findByDate(DateStart, DateEnd);
    } 

    // metodo para obtener solicitudes por rut tratante
    public List<Ticket> findByRutTratante(String rut) {
        return ticketRepository.findByRutTratante(rut);
    }

    public Ticket findBySolicitudId(String solicitudId) {
        return ticketRepository.findBySolicitudId(solicitudId);
    }

    //Metodo para obtener tickets por unidad
    public Map<String, Long> countTicketsByUnidad(int year) {
        return ticketRepository.countTicketsByUnidadAndYear(year);
    }

    public Ticket updateById(String id, Map<String, Object> updates){
        ticketRepository.updateById(id, updates);
        return ticketRepository.findById(id);
    }

    public void deleteById(String id){
        ticketRepository.deleteById(id);
    }

    public List<Ticket> getUpcomingTickets(String rutTratante) {
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        LocalDateTime endOfThreeDaysLater = LocalDate.now().plusDays(3).atTime(23, 59, 59);
        return ticketRepository.findTicketsBetweenDatesAndRut(startOfToday, endOfThreeDaysLater, rutTratante);
    }




}
