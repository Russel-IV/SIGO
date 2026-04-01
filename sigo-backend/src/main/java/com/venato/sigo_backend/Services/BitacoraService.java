package com.venato.sigo_backend.Services;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.venato.sigo_backend.Entities.Bitacora;
import com.venato.sigo_backend.Repositories.BitacoraRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BitacoraService {

    private final BitacoraRepository bitacoraRepository;

    public Bitacora save(Bitacora bitacora){
        return bitacoraRepository.save(bitacora);
    }

    public List<Bitacora> findAll(){
        return bitacoraRepository.findAll();
    }

    public List<Bitacora> findByRut(String rutPaciente) {
        return bitacoraRepository.findByRut(rutPaciente);
    } 

    public Bitacora findById(String id) {
        return bitacoraRepository.findById(id);
    } 

    public List<Bitacora> findByRutAndLastMonth(String rutPaciente, int days) {
        return bitacoraRepository.findByRutAndLastMonth(rutPaciente, days);
    }

    public Bitacora updateById(String id, Map<String, Object> updates){
        bitacoraRepository.updateById(id, updates);
        return bitacoraRepository.findById(id);
    }

    public void deleteById(String id){
        bitacoraRepository.deleteById(id);
    }
}
