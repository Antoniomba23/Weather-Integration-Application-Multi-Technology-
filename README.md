# Weather Integration Application (Multi-Technology)

Este repositorio contiene tres implementaciones diferentes para el consumo de la API de OpenWeatherMap, diseñadas como un estudio comparativo de tecnologías de desarrollo en el lado del cliente (Frontend) y en el lado del servidor (Backend con Python y Node.js).

El objetivo del proyecto es demostrar el manejo de asincronía, control de flujo, llamadas HTTP, persistencia en memoria y estructuración de variables de entorno seguras.

---

## Estructura del Repositorio

*   **cli-python/**: Implementación síncrona en terminal utilizando Python y la librería `requests`.
*   **cli-node/**: Implementación asíncrona en terminal utilizando Node.js y la API nativa `fetch`.
*   **web-client/**: Cliente web responsivo de una sola página (SPA) construido con HTML5, CSS3 y JavaScript nativo.

---

## Comparativa Técnica

### 1. Modelo de Concurrencia
*   **Python (Síncrono y Bloqueante):** La llamada HTTP a la API de clima se realiza de forma bloqueante mediante la librería `requests`. El hilo de ejecución del script se suspende hasta que el servidor remoto responde.
*   **Node.js (Asíncrono y No Bloqueante):** Utiliza el bucle de eventos (Event Loop) de Node.js. La petición se realiza con la API `fetch` nativa (retornando una Promesa). Mientras espera la respuesta del servidor, el hilo principal queda libre para atender otros eventos de I/O.
*   **Web Client (Asíncrono en el Navegador):** Realiza la llamada HTTP directa mediante `fetch` asíncrono, permitiendo que la interfaz de usuario se mantenga fluida sin congelar la renderización.

### 2. Gestión de Variables de Entorno (Seguridad)
*   Tanto la versión de Python como la de Node.js cargan la clave de la API (`OPENWEATHER_API_KEY`) desde un archivo `.env` local utilizando las librerías `python-dotenv` y `dotenv` respectivamente, asegurando que las credenciales sensibles nunca se expongan en el sistema de control de versiones.
*   En la versión Web Client, la clave de API está declarada en el lado del cliente para facilitar la portabilidad directa sin servidor, teniendo en cuenta la limitación de seguridad que esto implica en entornos de producción (exposición de la clave en el código fuente del navegador).

---

## Instalación y Ejecución

### Versión Python (CLI)
Requisitos: Python 3.10 o superior.

1. Navegar al directorio:
   ```bash
   cd cli-python
   ```
2. Instalar dependencias:
   ```bash
   pip install -r requirements.txt
   ```
3. Crear un archivo `.env` basado en `.env.example` e introducir la clave de API de OpenWeatherMap.
4. Ejecutar el script:
   ```bash
   python main.py
   ```

### Versión Node.js (CLI)
Requisitos: Node.js v18 o superior.

1. Navegar al directorio:
   ```bash
   cd cli-node
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Crear un archivo `.env` basado en `.env.example` e introducir la clave de API de OpenWeatherMap.
4. Ejecutar el programa:
   ```bash
   npm start
   ```

### Versión Web Client (HTML/CSS/JS)
Requisitos: Cualquier navegador moderno (Chrome, Firefox, Safari, Edge).

1. Navegar al directorio `web-client`.
2. Abrir el archivo `index.html` haciendo doble clic en el explorador de archivos.
3. La interfaz web es autoejecutable y no requiere la instalación de servidores locales ni herramientas de consola.

---

## Estructura de Datos (JSON de API)

La aplicación consume el endpoint de clima actual de OpenWeatherMap y extrae datos estructurados desde el siguiente esquema JSON simplificado:

```json
{
  "name": "Nombre de la Ciudad",
  "sys": {
    "country": "Código de País"
  },
  "main": {
    "temp": "Temperatura Actual (Celsius)",
    "feels_like": "Sensación Térmica (Celsius)",
    "humidity": "Porcentaje de Humedad"
  },
  "wind": {
    "speed": "Velocidad del viento (m/s)"
  },
  "weather": [
    {
      "description": "Descripción del estado del cielo"
    }
  ]
}
```

El mapeo seguro se realiza extrayendo el primer objeto de la lista `weather` para evitar errores de tipo si el array se encuentra vacío.
