// src/Components/dashboard/BarChart.js
import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const BarChart = () => {
  const data = {
    labels: ['Solicitudes del Mes', 'Comités del Mes'],
    datasets: [
      {
        label: 'Flujo estimado de trabajo',
        data: [30, 12], // Valores de ejemplo para solicitudes y comités
        backgroundColor: ['#42A5F5', '#66BB6A'], // Colores de las barras
        borderColor: ['#1E88E5', '#43A047'], // Bordes de las barras
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Solicitudes y Comités del Mes',
      },
    },
  };

  return <Bar data={data} options={options} />;
};

export default BarChart;
