from flask import Flask, jsonify, request
from flask_cors import CORS
import json






# Datos de los usuarios hardcodeados
pacientes = [
    {
        "rut": "25513574-0",
        "datos_demograficos": {
            "nombre": "Mario Castañeda", 
            "fecha_nacimiento": "2001-04-10", 
            "telefono": 945875946, 
            "sexo": "masculino",
            "correo": "hola@gmail.com"
        }
    },
    {
        "rut": "17483956-7",
        "datos_demograficos": {
            "nombre": "Ana María López",
            "fecha_nacimiento": "1995-08-15",
            "telefono": 923456789,
            "sexo": "femenino",
            "correo": "eeee@gmail.com"
        }
    },
    {
        "rut": "18675432-1",
        "datos_demograficos": {
            "nombre": "Carlos García",
            "fecha_nacimiento": "1987-12-03",
            "telefono": 912345678,
            "sexo": "masculino"
        }
    },
    {
        "rut": "21564321-9",
        "datos_demograficos": {
            "nombre": "Sofía Hernández",
            "fecha_nacimiento": "2000-05-23",
            "telefono": 987654321,
            "sexo": "femenino"
        }
    }
]

# Bitacoras del usuario 89012345-6 hardcodeado
bitacoras = [
    {
        "id": "66ec6d8af179492b613cf053",
        "rutPaciente": "89012345-6",
        "fecha": "2024-09-19 15:28",
        "observacion": "El paciente siente un leve dolor abdominal, tiene la temperatura corporal muy elevada",
        "pana": ['activo', 'alerta', 'inspirado'],
        "sintomas:": []
    },
    {
        "id": "66ec724df179492b613cf054",
        "rutPaciente": "89012345-6",
        "fecha": "2024-09-19 15:49",
        "observacion": "El paciente tiene muchos mocos",
        "pana": ['activo', 'inspirado'],
        "sintomas": ['fiebre']
    },
    {
        "id": "66eca1d674a90062a3db0995",
        "rutPaciente": "89012345-6",
        "fecha": "2024-09-19 19:11",
        "observacion": "El paciente tiene una alta temperatura, y fuertes dolores en el abdom3n.",
        "pana": [],
        "sintomas": []
    }
]

sintomas = []

settings = {"settingsDD": {"rutaEndpoint": "http://127.0.0.1:5000/api/paciente/25513574-0",
                           "rutaNombre": "datos_demograficos/nombre",
                           "rutaFechaNacimiento": "datos_demograficos/fecha_nacimiento",
                           "rutaTelefono": "datos_demograficos/telefono",
                           "rutaCorreo": "datos_demograficos/correo",
                           "rutaSexo": "datos_demograficos/sexo",
                           "formatoFecha": "YYYY/MM/DD",
                           "masculinoEqv": "masculino",
                           "femeninoEqv": "femenino"},
            "settingsImg": {"endPoint": "http://127.0.0.1:5001/api/imagenologia/rut",
                            "rutaExamenes": "examenes_imagenologia",
                            "identificadorID": "id_examen",
                            "enlaceDescarga": "enlace_descarga"},
                           
            "settingsSintomas": []}

settingsImg =  {"endPoint": "http://3.135.17.248:5001/api/imagenologia/rut",
                            "rutaExamenes": "examenes_imagenologia",
                            "identificadorID": "id_examen",
                            "enlaceDescarga": "enlace_descarga"}

app = Flask(__name__)
CORS(app)

# Ruta para devolver los settings
@app.route('/api/settings', methods = ['GET'])
def obtener_settings():
    return jsonify(settings)

# Ruta para devolver los settingsImg
@app.route('/api/settingsImg', methods = ['GET'])
def obtener_settingsImg():
    return jsonify(settingsImg)

# Ruta para actualizar los settings de DD
@app.route('/api/settings/<ruta>', methods = ['PUT'])
def actualizar_settings(ruta):
    data = request.get_json()
    settings["settingsDD"][ruta] = data[ruta]
    return jsonify(settings)

# Ruta para devolver las bitacoras fake
@app.route('/api/bitacoras/89012345-6', methods=['GET'])
def obtener_bitacoras():
    return jsonify(bitacoras)

# Ruta para devolver un los datos de un paciente especifico
@app.route('/api/paciente/<rut>', methods=['GET'])
def obtener_saludo(rut):
    for paciente in pacientes:
        if paciente["rut"] == rut:
            return jsonify(paciente)
    return jsonify({"error": "usuario no encontrado"})


# Rutas para el CRUD de síntomas
@app.route('/api/sintomas', methods=['GET'])
def read_sintomas():
    if len(sintomas) == 0:
        return jsonify({"error": "no hay ningún síntoma de momento",
                        "sintomas": sintomas})
    else:
        return jsonify({"sintomas": sintomas})

# Añadir un nuevo síntoma
@app.route('/api/sintomas', methods=['POST'])
def create_sintomas():
    data = request.get_json()
    sintomas.append(data['sintoma'])
    return jsonify({"sintomas": sintomas})

# Eliminar un síntoma
@app.route('/api/sintomas', methods=['DELETE'])
def delete_sintomas():
    data = request.get_json()

    for sintoma in sintomas:
        if sintoma == data['sintoma']:
            sintomas.remove(sintoma)
            return jsonify({"sintomas": sintomas})
    
    return jsonify({"error": "ese sintoma no existe en la DB"})

# Test de resumen de bitacoras
@app.route('/api/bitacoras', methods=['GET'])
def obtener_resumen_bitacoras():
    json_prueba = [
    {
        "id": "1236",
        "rutPaciente": "15348956-3",
        "fecha": "12-03-2020",
        "observacion": "El paciente reporta dolor de cabeza y congestión nasal, acompañado de fiebre."
    },
    {
        "id": "1237",
        "rutPaciente": "20457894-1",
        "fecha": "21-08-2019",
        "observacion": "El paciente menciona un fuerte dolor abdominal y mareos leves."
    },
    {
        "id": "1238",
        "rutPaciente": "31790546-7",
        "fecha": "09-07-2021",
        "observacion": "Se queja de fiebre alta, además de dolor de cabeza constante y congestión nasal."
    },
    {
        "id": "1239",
        "rutPaciente": "11122334-8",
        "fecha": "15-01-2022",
        "observacion": "Dolor abdominal persistente, algo de fiebre y congestión nasal."
    },
    {
        "id": "1240",
        "rutPaciente": "29876543-2",
        "fecha": "03-05-2023",
        "observacion": "El paciente describe dolor de cabeza moderado y congestión nasal con mucho moco."
    }
    ]
    return jsonify(json_prueba)


# Ruta para crear un nuevo recurso (simulando con un diccionario)
@app.route('/api/recurso', methods=['POST'])
def crear_recurso():
    data = request.get_json()
    nuevo_recurso = {
        'nombre': data['nombre'],
        'descripcion': data['descripcion']
    }
    return jsonify(nuevo_recurso), 201

# Ruta para devolver todos los recursos (ejemplo estático)
@app.route('/api/recursos', methods=['GET'])
def obtener_recursos():
    recursos = [
        {'id': 1, 'nombre': 'Recurso1', 'descripcion': 'Descripción del recurso 1'},
        {'id': 2, 'nombre': 'Recurso2', 'descripcion': 'Descripción del recurso 2'}
    ]
    return jsonify(recursos)

if __name__ == '__main__':
    app.run(debug=True)