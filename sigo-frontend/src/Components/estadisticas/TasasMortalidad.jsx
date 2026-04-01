import tasasEstNorm from '../tasasEstNorm.json';

//
export const buscarTasaMortNorm = (cie10) => {
    const entry = tasasEstNorm.find(item => item.cie10 === cie10);
    return entry ? parseFloat(entry.norm) : 0;
};

//
export const getTasaMort = (pacientesFiltrados, rut) => {
    let tasaMortAcum = 0;
    const paciente = pacientesFiltrados.find(p => p.rut === rut);
    if (paciente && paciente.diagnosticos) {
        if (paciente.diagnosticos.length > 0) {
            paciente.diagnosticos.forEach(diagnostico => {
                const cie10 = diagnostico.cie10.substring(0, 3);
                const tasaMortNorm = buscarTasaMortNorm(cie10);
                tasaMortAcum = tasaMortAcum + tasaMortNorm;
            });
        }
    }
    return tasaMortAcum;
};
