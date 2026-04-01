package com.venato.sigo_backend.Services;


import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.venato.sigo_backend.Entities.Diagnostico;
import com.venato.sigo_backend.Entities.Paciente;
import com.venato.sigo_backend.Repositories.PacienteRepository;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PacienteService {

    private final PacienteRepository pacienteRepository;

    public Paciente save(Paciente paciente){
        return pacienteRepository.save(paciente);
    }

    public void saveAll(List<Paciente> pacientes) {
        pacienteRepository.saveAll(pacientes);
    }

    public List<Paciente> findAll(){
        return pacienteRepository.findAll();
    }

    public Page<Paciente> findPage(Pageable pageable) {
        return pacienteRepository.findPage(pageable);
    }

    public Paciente findById(String id) {
        return pacienteRepository.findById(id);
    }

    public Paciente findByRut(String rut) {
        return pacienteRepository.findByRut(rut);
    } 

    public List<Paciente> findListByRuts(List<String> ruts) {
        return pacienteRepository.findListByRuts(ruts);
    }

    // Método para contar pacientes por etapa
    public Map<String, Long> countPacientesByEtapa() {
        return pacienteRepository.countPacientesByEtapa();
    }

    // Método para contar pacientes por estado (vivos y fallecidos)
    public Map<String, Long> countPacientesByEstado() {
        return pacienteRepository.countPacientesByEstado();
    }

    // Método para contar pacientes por diagnóstico
    public Map<String, Long> countPacientesByDiagnostico() {
        return pacienteRepository.countPacientesByDiagnostico();
    }

    public Paciente updateByRut(String rut, Map<String, Object> updates) {
        // Actualizar el paciente en la base de datos
        pacienteRepository.updateByRut(rut, updates);
        
        // Recuperar el paciente actualizado (opcional)
        return pacienteRepository.findByRut(rut);
    }

    public void deleteByRut(String rut){
        pacienteRepository.deleteByRut(rut);
    }


    public Map<String, Object> getDataUltimoAnio(int ano) {
        List<Paciente> pacientes = pacienteRepository.findAll(); // Obtener todos los pacientes
    
        String[] meses = {"enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"};
        int anoActual = ano;
        Map<String, Map<String, Integer>> conteoPorMes = new HashMap<>();
    
        for (Paciente paciente : pacientes) {
            // Procesar fecha de registro si es del año actual
            LocalDate fechaIngreso = paciente.getFechaIngreso();
            if (fechaIngreso != null && fechaIngreso.getYear() == anoActual) {
                String mesRegistro = meses[fechaIngreso.getMonthValue() - 1];
                conteoPorMes.putIfAbsent(mesRegistro, new HashMap<>(Map.of("registrados", 0, "fallecidos", 0)));
                conteoPorMes.get(mesRegistro).put("registrados", conteoPorMes.get(mesRegistro).get("registrados") + 1);
            }
    
            // Procesar fecha de defunción si es del año actual
            LocalDate fechaDefuncion = paciente.getFechaDefuncion();
            if (fechaDefuncion != null && fechaDefuncion.getYear() == anoActual) {
                String mesDefuncion = meses[fechaDefuncion.getMonthValue() - 1];
                conteoPorMes.putIfAbsent(mesDefuncion, new HashMap<>(Map.of("registrados", 0, "fallecidos", 0)));
                conteoPorMes.get(mesDefuncion).put("fallecidos", conteoPorMes.get(mesDefuncion).get("fallecidos") + 1);
            }
        }
    
        // Convertir el mapa a un array ordenado
        List<Map<String, Object>> dataAnual = new ArrayList<>();
        for (String mes : meses) {
            Map<String, Integer> data = conteoPorMes.getOrDefault(mes, Map.of("registrados", 0, "fallecidos", 0));
            
            Map<String, Object> mesData = new HashMap<>();
            mesData.put("mes", mes);
            mesData.put("registrados", data.get("registrados"));
            mesData.put("fallecidos", data.get("fallecidos"));
            
            dataAnual.add(mesData);
        }
    
        // Convertir a bimestral y trimestral
        List<Map<String, Object>> dataBimestral = transformarABimestral(dataAnual);
        List<Map<String, Object>> dataTrimestral = transformarATrimestral(dataAnual);
    
        Map<String, Object> result = new HashMap<>();
        result.put("dataAnual", dataAnual);
        result.put("dataBimestral", dataBimestral);
        result.put("dataTrimestral", dataTrimestral);
    
        return result;
    }
    
    private List<Map<String, Object>> transformarABimestral(List<Map<String, Object>> datos) {
        List<Map<String, Object>> bimestres = new ArrayList<>();
    
        String[] nombresBimestres = {"ene-feb", "mar-abr", "may-jun", "jul-ago", "sep-oct", "nov-dic"};
        int[] indices = {0, 2, 4, 6, 8, 10};
    
        for (int i = 0; i < nombresBimestres.length; i++) {
            int indice1 = indices[i];
            int indice2 = indice1 + 1;
    
            Map<String, Object> mes1 = datos.get(indice1);
            Map<String, Object> mes2 = datos.get(indice2);
    
            Map<String, Object> bimestre = new HashMap<>();
            bimestre.put("mes", nombresBimestres[i]);
            bimestre.put("diagnosticos",
                ((Integer) mes1.getOrDefault("diagnosticos", 0)) +
                ((Integer) mes2.getOrDefault("diagnosticos", 0))
            );
    
            bimestres.add(bimestre);
        }
    
        return bimestres;
    }
    
    private List<Map<String, Object>> transformarATrimestral(List<Map<String, Object>> datos) {
        List<Map<String, Object>> trimestres = new ArrayList<>();
    
        String[] nombresTrimestres = {"ene-feb-mar", "abr-may-jun", "jul-ago-sep", "oct-nov-dic"};
        int[] indices = {0, 3, 6, 9};
    
        for (int i = 0; i < nombresTrimestres.length; i++) {
            int indice1 = indices[i];
            int indice2 = indice1 + 1;
            int indice3 = indice1 + 2;
    
            Map<String, Object> mes1 = datos.get(indice1);
            Map<String, Object> mes2 = datos.get(indice2);
            Map<String, Object> mes3 = datos.get(indice3);
    
            Map<String, Object> trimestre = new HashMap<>();
            trimestre.put("mes", nombresTrimestres[i]);
            trimestre.put("diagnosticos",
                ((Integer) mes1.getOrDefault("diagnosticos", 0)) +
                ((Integer) mes2.getOrDefault("diagnosticos", 0)) +
                ((Integer) mes3.getOrDefault("diagnosticos", 0))
            );
    
            trimestres.add(trimestre);
        }
    
        return trimestres;
    }

public Map<String, Object> getDataPorDiagnostico(int ano, String diagnostico) {
    List<Paciente> pacientes = pacienteRepository.findAll(); // Obtener todos los pacientes
    
    String[] meses = {"enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"};
    int anoActual = ano;
    Map<String, Integer> conteoPorMes = new HashMap<>();

    for (Paciente paciente : pacientes) {
        // Recorrer los diagnósticos del paciente
        for (Diagnostico diag : paciente.getDiagnosticos()) {
            String cie10 = diag.getCie10();
            LocalDate fechaDiagnostico = diag.getFecha();

            // Verificar si el diagnóstico coincide y pertenece al año especificado
            if (cie10.equalsIgnoreCase(diagnostico) && fechaDiagnostico.getYear() == anoActual) {
                String mesDiagnostico = meses[fechaDiagnostico.getMonthValue() - 1];
                conteoPorMes.put(mesDiagnostico, conteoPorMes.getOrDefault(mesDiagnostico, 0) + 1);
            }
        }
    }

    // Convertir el mapa de conteo mensual a un array ordenado para el reporte anual
    List<Map<String, Object>> dataAnual = new ArrayList<>();
    for (String mes : meses) {
        Map<String, Object> mesData = new HashMap<>();
        mesData.put("mes", mes);
        mesData.put("diagnosticos", conteoPorMes.getOrDefault(mes, 0));
        dataAnual.add(mesData);
    }

    // Generar reporte bimestral y trimestral
    List<Map<String, Object>> dataBimestral = transformarABimestral(dataAnual);
    List<Map<String, Object>> dataTrimestral = transformarATrimestral(dataAnual);

    // Crear el resultado final
    Map<String, Object> result = new HashMap<>();
    result.put("dataAnual", dataAnual);
    result.put("dataBimestral", dataBimestral);
    result.put("dataTrimestral", dataTrimestral);

    return result;
}

    
  
}
