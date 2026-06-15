import os
import sys
import random
import requests
from dotenv import load_dotenv

# Cargar las variables de entorno desde el archivo .env
load_dotenv()

# Obtener la API Key desde las variables de entorno
API_KEY = os.getenv("OPENWEATHER_API_KEY")

# Variable global para rastrear si estamos usando datos simulados
MODO_SIMULACION = not API_KEY or API_KEY == "tu_api_key_aqui"

def obtener_clima(ciudad):
    """
    Funcion que realiza la peticion HTTP a la API de OpenWeatherMap.
    Si estamos en MODO_SIMULACION, genera un JSON simulado con la misma estructura.
    """
    if MODO_SIMULACION:
        temp_simulada = round(random.uniform(5.0, 35.0), 1)
        feels_like_simulada = round(temp_simulada + random.uniform(-2.0, 2.0), 1)
        humedad_simulada = random.randint(30, 90)
        viento_simulado = round(random.uniform(0.5, 12.0), 1)
        climas = ["despejado", "nubes dispersas", "lluvia ligera", "cielo cubierto", "tormenta"]
        clima_elegido = random.choice(climas)
        
        return {
            "name": ciudad,
            "sys": {"country": "MOCK"},
            "main": {
                "temp": temp_simulada,
                "feels_like": feels_like_simulada,
                "humidity": humedad_simulada
            },
            "wind": {"speed": viento_simulado},
            "weather": [{"description": clima_elegido}]
        }

    url_base = "https://api.openweathermap.org/data/2.5/weather"
    parametros = {
        "q": ciudad,
        "appid": API_KEY,
        "units": "metric",
        "lang": "es"
    }
    
    try:
        respuesta = requests.get(url_base, params=parametros)
        respuesta.raise_for_status()
        return respuesta.json()
        
    except requests.exceptions.HTTPError as error_http:
        codigo_estado = respuesta.status_code
        if codigo_estado == 404:
            print(f"Error: La ciudad '{ciudad}' no existe o no fue encontrada.")
        elif codigo_estado == 401:
            print("Error de autorizacion: Tu API Key no es valida o no esta activa.")
        else:
            print(f"Error HTTP ({codigo_estado}): {error_http}")
        return None
    except requests.exceptions.ConnectionError:
        print("Error de conexion: No se pudo conectar con el servidor de clima.")
        return None
    except Exception as e:
        print(f"Ocurrio un error inesperado: {e}")
        return None

def mostrar_clima(datos):
    """
    Funcion que extrae y renderiza los datos clave en consola sin emojis.
    """
    if not datos:
        return
        
    nombre_ciudad = datos.get("name")
    pais = datos.get("sys", {}).get("country", "")
    
    datos_principales = datos.get("main", {})
    temperatura = datos_principales.get("temp")
    sensacion_termica = datos_principales.get("feels_like")
    humedad = datos_principales.get("humidity")
    
    viento = datos.get("wind", {}).get("speed")
    
    lista_clima = datos.get("weather", [])
    descripcion = "no disponible"
    if len(lista_clima) > 0:
        descripcion = lista_clima[0].get("description", "no disponible")
        
    print("\n" + "="*45)
    print(f"CLIMA EN {nombre_ciudad.upper()} ({pais})")
    print("="*45)
    print(f"Estado del cielo:  {descripcion.capitalize()}")
    print(f"Temperatura:      {temperatura} C")
    print(f"Sensacion termica: {sensacion_termica} C")
    print(f"Humedad relativa:  {humedad}%")
    print(f"Velocidad viento:  {viento} m/s")
    print("="*45)
    if MODO_SIMULACION:
        print("[Modo Simulacion Activo - Sin API Key Real]")
        print("="*45)
    print()

def iniciar_programa():
    print("CLI del Tiempo (Version Python)")
    if MODO_SIMULACION:
        print("AVISO: No se detecto 'OPENWEATHER_API_KEY' en el archivo '.env'.")
        print("Iniciando en MODO SIMULACION automatica para pruebas.\n")
        
    while True:
        ciudad = input("Escribe el nombre de una ciudad (o escribe 'salir' para finalizar): ").strip()
        
        if ciudad.lower() == 'salir':
            print("Hasta luego! Gracias por usar la CLI de clima en Python.")
            break
            
        if not ciudad:
            print("Por favor, introduce un nombre de ciudad valido.")
            continue
            
        datos_clima = obtener_clima(ciudad)
        mostrar_clima(datos_clima)

if __name__ == "__main__":
    iniciar_programa()
