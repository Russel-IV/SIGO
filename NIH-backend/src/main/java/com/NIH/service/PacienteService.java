package com.NIH.service;

import com.NIH.model.Paciente;
import com.NIH.repository.PacienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PacienteService {
    private final PacienteRepository pacienteRepository;

    public List<Paciente> findAll(){
        return pacienteRepository.findAll();
    }

    public Paciente findByRut(String rut) {
        return pacienteRepository.findByRut(rut);
    }

    public void saveAll(List<Paciente> pacientesNIH){
        pacienteRepository.saveAll(pacientesNIH);
    }
}
