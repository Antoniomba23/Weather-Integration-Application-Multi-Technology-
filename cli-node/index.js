import readline from 'readline';
import process from 'process';
import dotenv from 'dotenv';

// Cargar las variables de entorno desde el archivo .env
dotenv.config();

// Obtener la API Key desde las variables de entorno
const API_KEY = process.env.OPENWEATHER_API_KEY;

// Variable global para rastrear si estamos usando datos simulados
const MODO_SIMULACION = !API_KEY || API_KEY === "tu_api_key_aqui";

// Creamos una interfaz de lectura/escritura para la consola
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Helper: Convertimos la lectura de consola (readline) en una Promesa
const preguntar = (pregunta) => {
    return new Promise((resolve) => {
        rl.question(pregunta, (respuesta) => {
            resolve(respuesta.trim());
        });
    });
};

async function obtenerClima(ciudad) {
    if (MODO_SIMULACION) {
        const tempSimulada = +(Math.random() * (35 - 5) + 5).toFixed(1);
        const feelsLikeSimulada = +(tempSimulada + (Math.random() * 4 - 2)).toFixed(1);
        const humedadSimulada = Math.floor(Math.random() * (90 - 30) + 30);
        const vientoSimulado = +(Math.random() * 11.5 + 0.5).toFixed(1);
        
        const climas = ["despejado", "nubes dispersas", "lluvia ligera", "cielo cubierto", "tormenta"];
        const climaElegido = climas[Math.floor(Math.random() * climas.length)];
        
        return {
            name: ciudad,
            sys: { country: "MOCK" },
            main: {
                temp: tempSimulada,
                feels_like: feelsLikeSimulada,
                humidity: humedadSimulada
            },
            wind: { speed: vientoSimulado },
            weather: [{ description: climaElegido }]
        };
    }

    const urlBase = "https://api.openweathermap.org/data/2.5/weather";
    const url = `${urlBase}?q=${encodeURIComponent(ciudad)}&appid=${API_KEY}&units=metric&lang=es`;
    
    try {
        const respuesta = await fetch(url);
        
        if (!respuesta.ok) {
            const codigo = respuesta.status;
            if (codigo === 404) {
                console.log(`Error: La ciudad '${ciudad}' no existe o no fue encontrada.`);
            } else if (codigo === 401) {
                console.log("Error de autorizacion: Tu API Key no es valida o aun no esta activa.");
            } else {
                console.log(`Error HTTP (${codigo}): Problema al consultar la API.`);
            }
            return null;
        }
        
        const datos = await respuesta.json();
        return datos;
        
    } catch (error) {
        console.log("Error de conexion: No se pudo establecer comunicacion con el servidor. Revisa tu internet.");
        return null;
    }
}

function mostrarClima(datos) {
    if (!datos) return;
    
    const { name: nombreCiudad, sys: { country: pais } = {}, main, weather = [], wind } = datos;
    
    const temperatura = main?.temp;
    const sensacionTermica = main?.feels_like;
    const humedad = main?.humidity;
    const velocidadViento = wind?.speed;
    
    const descripcionClima = weather[0]?.description || "No disponible";
    
    console.log("\n" + "=".repeat(45));
    console.log(`CLIMA EN ${nombreCiudad.toUpperCase()} (${pais})`);
    console.log("=".repeat(45));
    console.log(`Estado del cielo:  ${descripcionClima.charAt(0).toUpperCase() + descripcionClima.slice(1)}`);
    console.log(`Temperatura:      ${temperatura} C`);
    console.log(`Sensacion termica: ${sensacionTermica} C`);
    console.log(`Humedad relativa:  ${humedad}%`);
    console.log(`Velocidad viento:  ${velocidadViento} m/s`);
    console.log("=".repeat(45));
    if (MODO_SIMULACION) {
        console.log("[Modo Simulacion Activo - Sin API Key Real]");
        console.log("=".repeat(45));
    }
    console.log();
}

async function iniciarPrograma() {
    console.log("CLI del Tiempo (Version Node.js)");
    if (MODO_SIMULACION) {
        console.log("AVISO: No se detecto 'OPENWEATHER_API_KEY' en el archivo '.env'.");
        console.log("Iniciando en MODO SIMULACION automatica para pruebas.\n");
    }
    
    let ejecutando = true;
    
    while (ejecutando) {
        const ciudad = await preguntar("Escribe el nombre de una ciudad (o escribe 'salir' para finalizar): ");
        
        if (ciudad.toLowerCase() === 'salir') {
            console.log("Hasta luego! Gracias por usar la CLI de clima en Node.js.");
            ejecutando = false;
            rl.close();
            break;
        }
        
        if (ciudad === "") {
            console.log("Por favor, introduce un nombre de ciudad valido.");
            continue;
        }
        
        const datosClima = await obtenerClima(ciudad);
        mostrarClima(datosClima);
    }
}

// Ejecutamos la función de arranque
iniciarPrograma();
