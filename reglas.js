const TITULO = "Presenta sin tocar";

const PRESENTACION = "presentacion-wcag.html";
const MARGEN_PULGAR = 0.3;

function distancia(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function levantado(puntos, punta, nudillo) {
  return puntos[punta].y < puntos[nudillo].y;
}

function doblado(puntos, punta, nudillo) {
  return distancia(puntos[punta], puntos[0]) < distancia(puntos[nudillo], puntos[0]);
}

function contarDedos(puntos) {
  let total = 0;
  if (levantado(puntos, 8, 6)) total++;
  if (levantado(puntos, 12, 10)) total++;
  if (levantado(puntos, 16, 14)) total++;
  if (levantado(puntos, 20, 18)) total++;
  return total;
}

function cuatroDoblados(puntos) {
  return doblado(puntos, 8, 6) && doblado(puntos, 12, 10) && doblado(puntos, 16, 14) && doblado(puntos, 20, 18);
}

function pulgarMuyAlto(puntos) {
  const margen = MARGEN_PULGAR * distancia(puntos[0], puntos[9]);
  let masAlto = 1;
  for (let i = 5; i < puntos.length; i++) masAlto = Math.min(masAlto, puntos[i].y);
  return puntos[4].y < masAlto - margen;
}

function interpretar(puntos) {
  // pulgar arriba: los cuatro dedos doblados y la punta 4 bastante más alta que cualquier punto de los otros dedos
  if (cuatroDoblados(puntos) && pulgarMuyAlto(puntos)) return "pulgar arriba";
  // puño: cada punta (8, 12, 16, 20) está más cerca de la muñeca 0 que su nudillo, y así vale aunque la mano gire
  if (cuatroDoblados(puntos)) return "puño";
  const dedos = contarDedos(puntos);
  // mano abierta: las cuatro puntas quedan por encima de sus nudillos 6, 10, 14 y 18
  if (dedos === 4) return "mano abierta";
  // paz: suben el índice (8 sobre 6) y el corazón (12 sobre 10) y ninguno más
  if (dedos === 2 && levantado(puntos, 8, 6) && levantado(puntos, 12, 10)) return "paz";
  // índice: solo la punta 8 está por encima de su nudillo 6
  if (dedos === 1 && levantado(puntos, 8, 6)) return "índice";
  return "ninguno";
}

const escenario = document.createElement("div");
escenario.id = "escenario";
const marco = document.createElement("iframe");
marco.src = PRESENTACION;
marco.title = "Presentación sobre WCAG";
escenario.appendChild(marco);
document.getElementById("titulo").after(escenario);

const estilo = document.createElement("style");
estilo.textContent = `
  #escenario { width: 100%; aspect-ratio: 16 / 9; margin: 12px 0; background: #000; border-radius: 12px; overflow: hidden; }
  #escenario iframe { display: block; width: 100%; height: 100%; border: 0; }
  @media (min-width: 1000px) {
    body { display: grid; grid-template-columns: minmax(0, 1fr) 340px; column-gap: 24px; align-items: start; }
    body > * { grid-column: 2; }
    #titulo { grid-column: 1 / -1; }
    #escenario { grid-column: 1; grid-row: 2 / span 6; margin: 0; }
  }
`;
document.head.appendChild(estilo);

function presentacion() {
  try {
    return marco.contentWindow && marco.contentWindow.document ? marco.contentWindow : null;
  } catch (e) {
    return null;
  }
}

function pulsar(tecla) {
  const ventana = presentacion();
  if (!ventana) {
    mostrar("No llego a la presentación. Abre la web con https o desde localhost", "#C0392B");
    return false;
  }
  ventana.dispatchEvent(new ventana.KeyboardEvent("keydown", { key: tecla }));
  return true;
}

function posicion() {
  const ventana = presentacion();
  const cuenta = ventana && ventana.document.getElementById("cuenta");
  return cuenta ? cuenta.textContent : "";
}

function siguiente() {
  if (pulsar("ArrowRight")) mostrar("Siguiente · " + posicion(), "#2E5597");
}

function anterior() {
  if (pulsar("ArrowLeft")) mostrar("Anterior · " + posicion(), "#4B5563");
}

function portada() {
  if (pulsar("Home")) mostrar("Portada · " + posicion(), "#7D3C98");
}

function preparado() {
  mostrar("Preparado · " + posicion(), "#334155");
}

function vozEspanola() {
  const voces = speechSynthesis.getVoices();
  return voces.find((v) => v.lang === "es-ES") || voces.find((v) => v.lang && v.lang.startsWith("es")) || null;
}

function frase(texto) {
  const parte = new SpeechSynthesisUtterance(texto);
  parte.lang = "es-ES";
  const voz = vozEspanola();
  if (voz) parte.voice = voz;
  return parte;
}

function probarVoz() {
  if (!("speechSynthesis" in window)) {
    mostrar("Este navegador no puede leer en voz alta", "#C0392B");
    return;
  }
  if (speechSynthesis.speaking) speechSynthesis.cancel();
  const prueba = frase("Hola, así suena la lectura de las diapositivas");
  prueba.onstart = () => mostrar("Sonando la prueba de voz", "#2E7D4F");
  prueba.onerror = (e) => mostrar("Error de voz: " + e.error, "#C0392B");
  speechSynthesis.speak(prueba);
  const voz = vozEspanola();
  mostrar("Voces: " + speechSynthesis.getVoices().length + (voz ? ", española: " + voz.name : ", ninguna en español"), "#334155");
}

const botonVoz = document.createElement("button");
botonVoz.textContent = "Probar voz";
botonVoz.style.marginLeft = "8px";
botonVoz.addEventListener("click", probarVoz);
document.getElementById("empezar").after(botonVoz);

let vozLista = false;
document.getElementById("empezar").addEventListener("click", () => {
  if (vozLista || !("speechSynthesis" in window)) return;
  vozLista = true;
  speechSynthesis.speak(frase("Voz preparada"));
});

function hablar(texto) {
  if (!("speechSynthesis" in window)) {
    mostrar("Este navegador no puede leer en voz alta", "#C0392B");
    return;
  }
  if (speechSynthesis.speaking) speechSynthesis.cancel();
  let empezo = false;
  setTimeout(() => {
    texto.split(/(?<=[.!?:])\s+/).filter((f) => f.trim()).forEach((trozo, i) => {
      const parte = frase(trozo);
      if (i === 0) parte.onstart = () => (empezo = true);
      parte.onerror = (e) => {
        if (e.error !== "interrupted" && e.error !== "canceled") mostrar("Error de voz: " + e.error, "#C0392B");
      };
      speechSynthesis.speak(parte);
    });
    speechSynthesis.resume();
  }, 150);
  setTimeout(() => {
    if (!empezo) mostrar("La voz no arranca. Pulsa «Probar voz»", "#C0392B");
  }, 3000);
}

function leer() {
  const ventana = presentacion();
  const activa = ventana && ventana.document.querySelector(".slide.active");
  if (!activa) {
    mostrar("No encuentro la diapositiva para leerla", "#C0392B");
    return;
  }
  hablar(activa.innerText.replace(/\s+/g, " ").trim() || activa.dataset.titulo);
  mostrar("Leyendo: " + activa.dataset.titulo, "#9A4A00");
}

const ACCIONES = {
  "índice": siguiente,
  paz: anterior,
  "pulgar arriba": leer,
  "mano abierta": portada,
  "puño": preparado,
};
