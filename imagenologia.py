import uuid
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Función para generar un enlace de descarga de imágenes aleatorias
def generar_enlace_imagen():
    return f"https://picsum.photos/200/300?random={uuid.uuid4()}"

# Datos de prueba hardcodeados
data = [
    {
        "rut": '20734671-3',
        "examenes_imagenologia": [
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()}
        ]
    },
    {
        "rut": '11344910-1',
        "examenes_imagenologia": [
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()}
        ]
    },
    {
        "rut": '18993471-k',
        "examenes_imagenologia": [
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()}
        ]
    },
    {
        "rut": '8745123-6',
        "examenes_imagenologia": [
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()}
        ]
    },
    {
        "rut": '14859034-8',
        "examenes_imagenologia": [
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()},
            {"id_examen": str(uuid.uuid4()), "enlace_descarga": generar_enlace_imagen()}
        ]
    }
]
#Ruta para obtener los examenes de imagenologia
@app.route('/api/imagenologia', methods=['GET'])
def get_examenes():
    return jsonify(data)

@app.route('/api/imagenologia/<rut>', methods=['GET'])
def get_examenes_por_rut(rut):
    # Filtrar el dato que coincida con el RUT proporcionado
    examen = next((item for item in data if item["rut"] == rut), None)
    
    # Si no se encuentra el RUT, devolver un mensaje de error
    if examen is None:
        return jsonify({"error": "RUT no encontrado"}), 404
    
    return jsonify(examen)

if __name__ == '__main__':
    app.run(port=5001)
    app.run(debug=True)
