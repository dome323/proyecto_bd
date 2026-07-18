const resultado = document.getElementById("resultado");
const estadoBox = document.getElementById("estado");

async function obtener(url) {
  try {
    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Error en la consulta");
    }

    return data;
  } catch (error) {
    mostrarError(error.message);
    throw error;
  }
}

function mostrarTituloReporte(titulo, descripcion) {
  return `
    <div class="empty-state">
      <h3>${titulo}</h3>
      <p>${descripcion}</p>
    </div>
  `;
}

function mostrarError(mensaje) {
  resultado.innerHTML = `
    <div class="empty-state">
      <h3>Error en la consulta</h3>
      <p>${mensaje}</p>
    </div>
  `;
}

function renderProducciones(data, titulo = "Resultado del reporte") {
  if (!data.length) {
    resultado.innerHTML = mostrarTituloReporte(
      "Sin resultados",
      "No se encontraron producciones con los filtros seleccionados."
    );
    return;
  }

  const encabezado = mostrarTituloReporte(
    titulo,
    `Se encontraron ${data.length} producciones en MongoDB.`
  );

  const tarjetas = data
    .map(
      (p) => `
      <article class="card">
        <h3>${p.nombre}</h3>

        <p><strong>Tipo:</strong> ${p.tipo}</p>
        <p><strong>Estreno:</strong> ${new Date(p.fecha_estreno).toLocaleDateString()}</p>
        <p><strong>Reproducciones:</strong> ${p.reproducciones.toLocaleString()}</p>

        <p>
          <strong>Géneros:</strong>
          ${p.generos.map((g) => `<span class="badge">${g}</span>`).join(" ")}
        </p>

        <p><strong>Actores:</strong> ${p.actores.join(", ")}</p>

        ${
          p.duracion_min
            ? `<p><strong>Duración:</strong> ${p.duracion_min} minutos</p>`
            : ""
        }

        ${
          p.temporadas
            ? `<p><strong>Temporadas:</strong> ${p.temporadas}</p>`
            : ""
        }

        <p><strong>Premios:</strong> ${p.premios.join(", ")}</p>
      </article>
    `
    )
    .join("");

  resultado.innerHTML = encabezado + tarjetas;
}

function renderActores(data) {
  if (!data.length) {
    resultado.innerHTML = mostrarTituloReporte(
      "Sin resultados",
      "No se encontraron actores para mostrar."
    );
    return;
  }

  const encabezado = mostrarTituloReporte(
    "Actores con mayor número de participaciones",
    "Reporte generado con agregación de MongoDB usando agrupación por actor."
  );

  const tarjetas = data
    .map(
      (a) => `
      <article class="card">
        <h3>${a._id}</h3>
        <p><strong>Participaciones:</strong> ${a.participaciones}</p>
        <p><strong>Producciones:</strong> ${a.producciones.join(", ")}</p>
      </article>
    `
    )
    .join("");

  resultado.innerHTML = encabezado + tarjetas;
}

async function estado() {
  try {
    const data = await obtener("/api/estado");
    estadoBox.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    estadoBox.textContent = error.message;
  }
}

async function catalogo() {
  const data = await obtener("/api/producciones");
  renderProducciones(
    data,
    "Catálogo completo de películas y series"
  );
}

async function masReproducidas() {
  const data = await obtener("/api/reportes/mas-reproducidas?limite=5");
  renderProducciones(
    data,
    "Top 5 producciones más reproducidas"
  );
}

async function porPeriodo() {
  const data = await obtener(
    "/api/reportes/periodo?desde=2015-01-01&hasta=2023-12-31"
  );

  renderProducciones(
    data,
    "Producciones estrenadas entre 2015 y 2023"
  );
}

const generosDisponibles = [
  "Ciencia ficción",
  "Drama",
  "Acción",
  "Aventura",
  "Fantasía",
  "Crimen",
  "Misterio",
  "Romance",
  "Suspenso",
  "Comedia",
  "Animación",
  "Musical",
  "Historia"
];

const actoresDisponibles = [
  "Leonardo DiCaprio",
  "Anne Hathaway",
  "Matthew McConaughey",
  "Jessica Chastain",
  "Joseph Gordon-Levitt",
  "Tom Hardy",
  "Millie Bobby Brown",
  "Finn Wolfhard",
  "David Harbour",
  "Bryan Cranston",
  "Aaron Paul",
  "Anna Gunn",
  "Christian Bale",
  "Heath Ledger",
  "Pedro Pascal",
  "Bella Ramsey",
  "Jenna Ortega",
  "Emma Stone",
  "Ryan Gosling",
  "Zendaya"
];

function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function obtenerSugerencias(texto, lista) {
  const textoNormalizado = normalizarTexto(texto);

  return lista.filter((item) => {
    const itemNormalizado = normalizarTexto(item);

    return (
      itemNormalizado.includes(textoNormalizado) ||
      textoNormalizado.includes(itemNormalizado.slice(0, 5)) ||
      calcularCoincidencia(textoNormalizado, itemNormalizado) >= 0.45
    );
  });
}

function calcularCoincidencia(a, b) {
  let coincidencias = 0;

  for (const letra of a) {
    if (b.includes(letra)) {
      coincidencias++;
    }
  }

  return coincidencias / Math.max(a.length, b.length);
}

function mostrarSugerencias(titulo, mensaje, sugerencias, tipo) {
  const botones = sugerencias
    .slice(0, 4)
    .map(
      (s) => `
        <button onclick="${tipo === "genero" ? `usarGenero('${s}')` : `usarActor('${s}')`}">
          ${s}
        </button>
      `
    )
    .join("");

  resultado.innerHTML = `
    <div class="empty-state">
      <h3>${titulo}</h3>
      <p>${mensaje}</p>
      ${
        sugerencias.length
          ? `<p><strong>Quizá quisiste decir:</strong></p><div>${botones}</div>`
          : `<p>Intenta revisar la escritura o usar otro término.</p>`
      }
    </div>
  `;
}

function usarGenero(genero) {
  document.getElementById("genero").value = genero;
  porGenero();
}

function usarActor(actor) {
  document.getElementById("actor").value = actor;
  porActor();
}



async function porGenero() {
  const genero = document.getElementById("genero").value.trim();

  if (!genero) {
    resultado.innerHTML = mostrarTituloReporte(
      "Campo requerido",
      "Escribe un género antes de realizar la búsqueda. Ejemplo: Ciencia ficción."
    );
    return;
  }

  const data = await obtener(
    `/api/reportes/genero/${encodeURIComponent(genero)}`
  );

  if (data.length === 0) {
    const sugerencias = obtenerSugerencias(genero, generosDisponibles);

    mostrarSugerencias(
      "Género no encontrado",
      `No se encontraron producciones para "${genero}".`,
      sugerencias,
      "genero"
    );

    return;
  }

  renderProducciones(data, `Producciones del género: ${genero}`);
}

async function porActor() {
  const actor = document.getElementById("actor").value.trim();

  if (!actor) {
    resultado.innerHTML = mostrarTituloReporte(
      "Campo requerido",
      "Escribe el nombre de un actor antes de realizar la búsqueda. Ejemplo: Leonardo DiCaprio."
    );
    return;
  }

  const data = await obtener(
    `/api/reportes/actor/${encodeURIComponent(actor)}`
  );

  if (data.length === 0) {
    const sugerencias = obtenerSugerencias(actor, actoresDisponibles);

    mostrarSugerencias(
      "Actor no encontrado",
      `No se encontraron producciones donde participe "${actor}".`,
      sugerencias,
      "actor"
    );

    return;
  }

  renderProducciones(data, `Producciones donde participa: ${actor}`);
}

async function actoresParticipaciones() {
  const data = await obtener("/api/reportes/actores-participaciones");
  renderActores(data);
}

function limpiarResultados() {
  document.getElementById("genero").value = "";
  document.getElementById("actor").value = "";

  resultado.innerHTML = `
    <div class="empty-state">
      <h3>Selecciona un reporte</h3>
      <p>
        Usa los botones superiores para consultar el catálogo, buscar por género,
        buscar por actor o analizar participaciones.
      </p>
    </div>
  `;
}

estado();
limpiarResultados();