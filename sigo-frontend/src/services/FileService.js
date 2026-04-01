import axios from 'axios';

// Configura un interceptor para respuestas
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      console.log('Unauthorized! Please log in again.');
    }
    return Promise.reject(error);
  }
);

const API_URL = `${process.env.REACT_APP_API_URL}/api/files`;

class FileService {
  constructor(token) {
    this.token = token;
  }

  async uploadFile(file, rut, solicitudId){
    return await axios.post(API_URL, {'file': file, 'rut': rut, 'solicitudId': solicitudId}, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type' : 'multipart/form-data'
      }})
  }

  getFilesByRut(rut) {
    return axios.get(`${API_URL}/${rut}`, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    }).catch(error => {
      console.error('Error fetching files by RUT:', error);
      throw error;
    });
  }

  DownloadFile(rut, solicitudId) {
    return axios.get(`${API_URL}/${rut}/${solicitudId}`, {
      headers: {
        Authorization: `Bearer ${this.token}`
      },
      responseType: 'blob'
    }).catch(error => {
      console.error('Error downloading file:', error);
      throw error;
    });
  }


  deleteFile(solicitudId) {
    return axios.delete(`${API_URL}/${solicitudId}`, {
      headers: {
        Authorization: `Bearer ${this.token}`
      }
    }).catch(error => {
      console.error('Error deleting file:', error);
      throw error;
    });
  }


  
}

export default FileService;
