package com.venato.sigo_backend.Entities;

import java.util.Map;

import lombok.Data;

@Data
public class EstadisticasDTO {
    private Map<String, Integer> diagnosticosAnuales;  // Ej. { "CIE10_A": 10, "CIE10_B": 5 }
    private Map<Integer, Integer> pacientesFallecidosAnuales;  // Ej. { 2023: 15, 2024: 10 }
    private Map<String, Integer> comitesPorUnidad;  // Ej. { "Oncología": 8, "Cardiología": 5 }
    
}