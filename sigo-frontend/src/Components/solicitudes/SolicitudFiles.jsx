import { toast } from 'react-toastify';
import FileService from "../../services/FileService";

export const downloadFile = async (token, rutPaciente, solicitudId, filename, setDownloadingFiles) => {
    const fileService = new FileService(token);
    setDownloadingFiles((prev) => ({ ...prev, [solicitudId]: true }));
    
    try {
        const response = await fileService.DownloadFile(rutPaciente, solicitudId);
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
    } catch (error) {
        console.error("Error downloading file:", error);
        toast.error('Error al descargar el archivo.');
    } finally {
        setDownloadingFiles((prev) => ({ ...prev, [solicitudId]: false }));
    }
};

export const openFileInNewTab = async (token, rutPaciente, solicitudId) => {
    const fileService = new FileService(token);
    
    try {
        const response = await fileService.DownloadFile(rutPaciente, solicitudId);
        const blob = new Blob([response.data], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);
        const newTab = window.open();
        newTab.location.href = url;

        newTab.onload = () => {
            window.URL.revokeObjectURL(url);
        };
    } catch (error) {
        console.error("Error al descargar el PDF", error);
        toast.error('Error al abrir el archivo en una nueva pestaña.');
    }
};
