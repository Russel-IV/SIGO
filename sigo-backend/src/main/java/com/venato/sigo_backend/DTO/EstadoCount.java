package com.venato.sigo_backend.DTO;

public class EstadoCount {
    private Integer estado; // 0 para vivos, 1 para fallecidos
    private Long cantidad;

    // Getters y Setters
    public Integer getEstado() {
        return estado;
    }

    public void setEstado(Integer estado) {
        this.estado = estado;
    }

    public Long getCantidad() {
        return cantidad;
    }

    public void setCantidad(Long cantidad) {
        this.cantidad = cantidad;
    }

}
