package com.NIH.controller;

import com.NIH.model.Paciente;
import com.NIH.service.PacienteService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/NIH")
@RequiredArgsConstructor
public class PacienteController {

    private final PacienteService pacienteService;

    @GetMapping("/pacientesNIH")
    public List<Paciente> findAll() {
        return pacienteService.findAll();
    }

    @GetMapping("/pacienteNIH/{rut}")
    public Paciente findByRut(@PathVariable String rut) {
        return pacienteService.findByRut(rut);
    }

    //Agregado para poblar la base de datos NIH
    @PostMapping("/pacientesNIH")
    public void savePacientes(@RequestBody List<Paciente> pacientesNIH) {
        pacienteService.saveAll(pacientesNIH);
    }
    

}
