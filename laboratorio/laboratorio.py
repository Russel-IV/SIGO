import uuid
from flask import Flask, jsonify, send_from_directory
import os

from flask_cors import CORS

app = Flask(__name__)
CORS(app)


# Ruta a la carpeta donde están los PDFs
PDF_FOLDER = os.path.join(os.getcwd(), 'pdfs')

# Función para generar un enlace de descarga de los PDFs locales
def generar_enlace_pdf(filename):
    return f"http://127.0.0.1:5000/pdfs/{filename}"

# Datos de prueba hardcodeados
data = [
    {
        "rut": '20734671-3',
        "examenes_laboratorio": [
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_17038216-0.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_17038216-0.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_17038216-0.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_17038216-0.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_17038216-0.pdf")}
        ]
    },
    {
        "rut": '11344910-1',
        "examenes_laboratorio": [
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_50498743-9.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_50498743-9.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_50498743-9.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_50498743-9.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_50498743-9.pdf")}
        ]
    },
    {
        "rut": '18993471-k',
        "examenes_laboratorio": [
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_81576184-4.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_81576184-4.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_81576184-4.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_81576184-4.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_81576184-4.pdf")}
        ]
    },
    {
        "rut": '8745123-6',
        "examenes_laboratorio": [
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_82267499-4.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_82267499-4.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_82267499-4.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_82267499-4.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_82267499-4.pdf")}
        ]
    },
    {
        "rut": '14859034-8',
        "examenes_laboratorio": [
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_88972570-3.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_88972570-3.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_88972570-3.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_88972570-3.pdf")},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_pdf("documento_88972570-3.pdf")}
        ]
    }
]


# Ruta para acceder a los PDFs
@app.route('/pdfs/<path:filename>', methods=['GET'])
def download_pdf(filename):
    return send_from_directory(PDF_FOLDER, filename)

# Ruta para obtener los examenes de laboratorio
@app.route('/api/laboratorio', methods=['GET'])
def get_examenes():
    return jsonify(data)

# Ruta para obtener los examenes de laboratorio por RUT
@app.route('/api/laboratorio/<rut>', methods=['GET'])
def get_examenes_por_rut(rut):
    examen = next((item for item in data if item["rut"] == rut), None)
    if examen is not None:
        return jsonify(examen)
    else:
        return abort(404, description="RUT no encontrado")

if __name__ == '__main__':
    app.run(debug=True)
