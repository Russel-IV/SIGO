package com.venato.sigo_backend.Services;

public class MesEstadisticasDTO {
    private int completed;
    private int expired;
    private int pendiente;
    private int total;

    public void incrementCompleted() {
        this.completed++;
    }

    public void incrementExpired() {
        this.expired++;
    }

    public void incrementPendiente() {
        this.pendiente++;
    }

    public void incrementTotal() {
        this.total++;
    }

    // Getters y setters
    public int getCompleted() {
        return completed;
    }

    public int getExpired() {
        return expired;
    }

    public int getPendiente() {
        return pendiente;
    }

    public int getTotal() {
        return total;
    }
}