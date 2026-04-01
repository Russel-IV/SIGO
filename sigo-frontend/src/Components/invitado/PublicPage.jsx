import { Container, Grid } from '@mui/material';
import React, { useState } from 'react';
import { FaPenAlt } from "react-icons/fa";
import { TbHexagonLetterGFilled } from "react-icons/tb";
import { useNavigate } from 'react-router-dom';
import '../../styles/InicioPage.css';
import '../../styles/cards.css';
import '../../styles/texto.css';
import DashboardCard from '../DashboardCard';
import TestModal from './TestModal';

const PublicPage = () => {
  // --- Variables ---
  const navigate = useNavigate();
  const [testResult, setTestResult] = useState("");
  const [showModal, setShowModal] = useState(false);

  // --- Funciones y Hooks ---
  const handleCloseModal = () => {
    setShowModal(false);
  };

  // --- Renderizado ---
  return (
    <Container className="container mt-5 mb-5">
      <h2 className="txt-title">
        Bienvenido/a, invitado/a
      </h2>
      <div className='mt-3 mb-4'>
        ¿En qué podemos ayudarte?
      </div>

      <TestModal
        show={showModal}
        onHide={handleCloseModal}
        setTestResult={setTestResult}
      />

      <Grid container spacing={4}>
        <DashboardCard
          title="Sobre GES"
          content={
            <div className="card-content">
              <div className="card-text">
                <div style={{ width: "170px" }}>
                  Qué son las Garantías Explícitas en Salud y por qué deberías tenerlas presente.
                </div>
              </div>
              <TbHexagonLetterGFilled className="card-icon" size={150} />
            </div>
          }
        />

        <DashboardCard
          title="Test GES"
          content={
            <div className="card-content">
              <div className="card-text">
                <div style={{ width: "170px" }}>
                  Realiza un {<em>test</em>} para ver si puedes optar a las Garantías Explícitas en Salud de la rama oncológica.
                </div>
              </div>
              <FaPenAlt className="card-icon" size={150} />
            </div>
          }
          onClick={() => setShowModal(true)} // Abre el modal al hacer clic
        />

        {/* Tarjeta para mostrar el resultado del test como un DashboardCard */}
        {testResult && (
          <DashboardCard
            title="Resultados"
            content={
              <a
                href={resultLinks[testResult] || resultLinks["no puede"]} // Obtiene el enlace correspondiente o el de "no puede"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none', color: 'inherit' }} // Estilo para que no se vea como un enlace
              >
                <div className="card-content">
                  <div className="card-text">
                    {testResult === "no puede" ? (
                      <>
                        {`No puede optar a ninguna de las 17 GES documentadas. Le invitamos a visitar la página oficial del MINSAL para más información haciendo `}
                        <em>click</em>
                        {` en este recuadro.`}
                      </>
                    ) : (
                      <>
                        {`Usted puede optar al siguiente GES: `}
                        <strong>{testResult}</strong>
                        {`. Visite la página oficial del MINSAL para más información haciendo `}
                        <em>click</em>
                        {` en este recuadro.`}
                      </>
                    )}
                  </div>
                </div>
              </a>
            }
          />
        )}
      </Grid>
    </Container>
  );
};

export default PublicPage;

const resultLinks = {
  "Cáncer cérvico uterino": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18739.html",
  "Alivio del dolor y cuidados paliativos por cáncer avanzado": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18738.html",
  "Cáncer de mama": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18790.html",
  "Cáncer en personas menores de 15 años - Leucemias": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18802.html",
  "Cáncer en personas menores de 15 años - Linfomas y/o tumores sólidos": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18802.html",
  "Cáncer de testículo en personas de 15 años y más": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18804.html",
  "Linfomas en personas de 15 años y más": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18805.html",
  "Cáncer gástrico": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18816.html",
  "Cáncer de próstata en personas de 15 años y más": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18817.html",
  "Leucemia en personas de 15 años y más - Aguda": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18838.html",
  "Leucemia en personas de 15 años y más - Crónica": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18838.html",
  "Cáncer colorectal en personas de 15 años y más": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18886.html",
  "Cáncer de ovario epitelial": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18887.html",
  "Cáncer vesical en personas de 15 años y más": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18888.html",
  "Osteosarcoma en personas de 15 años y más": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18889.html",
  "Cáncer de pulmón en personas de 15 años y más": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18925.html",
  "Cáncer de tiroides en personas de 15 años y más": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18926.html",
  "Cáncer renal en personas de 15 años y más": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18927.html",
  "Mieloma múltiple en personas de 15 años y más": "https://www.superdesalud.gob.cl/difusion/665/w3-article-18928.html",
  "no puede": "https://www.superdesalud.gob.cl/difusion/665/w3-propertyvalue-1962.html#accesos_fichas_ges_6",
};
