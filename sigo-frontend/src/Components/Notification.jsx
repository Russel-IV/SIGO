import React from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/notificaciones.css';

const Notification = () => {
  return (
    <ToastContainer
      position="top-right"
      autoClose={15000}
      hideProgressBar={false}
      newestOnTop={false}
      closeButton={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      toastClassName="Toastify__toast-container"
    />
  );
};

export default Notification;