// Clave de API de OpenWeatherMap suministrada
const API_KEY = "ca882d1cfab7db849b7765c374e45717";

// Referencias a los elementos del DOM (Document Object Model)
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const resultContainer = document.getElementById("result-container");

// Escuchamos el evento de envio (submit) del formulario
searchForm.addEventListener("submit", async (event) => {
    // Evitamos que la pagina se recargue (comportamiento por defecto del formulario)
    event.preventDefault();
    
    const ciudad = cityInput.value.trim();
    if (!ciudad) return;

    // Activamos el estado de carga en la interfaz
    mostrarCargando();

    try {
        const datosClima = await obtenerClima(ciudad);
        if (datosClima) {
            renderizarClima(datosClima);
        }
    } catch (error) {
        mostrarError("No se pudo establecer comunicacion con el servidor. Revisa tu conexion a internet.");
    }
});

async function obtenerClima(ciudad) {
    const urlBase = "https://api.openweathermap.org/data/2.5/weather";
    // Construimos la URL de consulta. Usamos encodeURIComponent para escapar caracteres especiales de forma segura.
    const url = `${urlBase}?q=${encodeURIComponent(ciudad)}&appid=${API_KEY}&units=metric&lang=es`;

    const respuesta = await fetch(url);

    // Si la respuesta no es exitosa, evaluamos el codigo de estado HTTP
    if (!respuesta.ok) {
        const codigo = respuesta.status;
        if (codigo === 404) {
            mostrarError(`La ciudad "${ciudad}" no fue encontrada. Intentalo con otro nombre.`);
        } else if (codigo === 401) {
            mostrarError("Tu API Key de OpenWeatherMap no es valida o aun no esta activa.");
        } else {
            mostrarError(`Error del servidor (${codigo}). Intentalo mas tarde.`);
        }
        return null;
    }

    // Parseamos y retornamos los datos en formato JSON
    return await respuesta.json();
}

function mostrarCargando() {
    resultContainer.innerHTML = `
        <div class="loader">
            Buscando datos meteorologicos...
        </div>
    `;
}

function mostrarError(mensaje) {
    resultContainer.innerHTML = `
        <div class="error-message">
            <p><strong>Error:</strong> ${mensaje}</p>
        </div>
    `;
}

function renderizarClima(datos) {
    // Desestructuracion segura de datos
    const { name: nombreCiudad, sys: { country: pais } = {}, main, weather = [], wind } = datos;
    
    const temperatura = main?.temp ? Math.round(main.temp) : "--";
    const sensacionTermica = main?.feels_like ? Math.round(main.feels_like) : "--";
    const humedad = main?.humidity !== undefined ? main.humidity : "--";
    const velocidadViento = wind?.speed ? wind.speed : "--";
    
    const descripcion = weather[0]?.description || "No disponible";

    // Modificamos el contenido del contenedor con una plantilla HTML limpia y moderna
    resultContainer.innerHTML = `
        <article class="weather-card">
            <header class="weather-header">
                <h2 class="weather-city">${nombreCiudad}</h2>
                <span class="weather-country">${pais}</span>
            </header>

            <section class="weather-temp-section">
                <span class="weather-temp">${temperatura} C</span>
                <span class="weather-description">${descripcion}</span>
            </section>

            <footer class="weather-details-grid">
                <div class="detail-item">
                    <span class="detail-label">Sensacion</span>
                    <span class="detail-value">${sensacionTermica} C</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Humedad</span>
                    <span class="detail-value">${humedad}%</span>
                </div>
                <div class="detail-item" style="grid-column: span 2;">
                    <span class="detail-label">Velocidad del viento</span>
                    <span class="detail-value">${velocidadViento} m/s</span>
                </div>
            </footer>
        </article>
    `;
}
