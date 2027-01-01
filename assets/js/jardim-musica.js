/* ==========================================================================
   Jardim do Texugo — Trilha Musical Multimovimento por Página (Web Audio API)
   Cada página possui sua própria composição (tom, escala, timbres, movimentos)
   com duração igual ou superior ao tempo médio de leitura humana da página.
   ========================================================================== */
(function () {
  "use strict";
  // Inside the persistent shell frame the chapter page does NOT create its own audio:
  // it mirrors and controls the single engine that lives in the outer (top) document.
  var EMBEDDED = false;
  try { EMBEDDED = window.self !== window.top; } catch (e) { EMBEDDED = true; }

  var SCORES = {
    "home": {
      title: "A Fonte Sob o Barro",
      mood: "Ré Dórico · Piano de feltro, harpa, violoncelo e gotas d'água",
      duration: 1440, // 24:00 (3,416 palavras ~ 19.5 min)
      rootMidi: 50, // D3
      scale: [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19],
      bpm: 68,
      voice: "feltHarp",
      drone: "cello",
      rain: false,
      movements: [
        { name: "I · Abertura na Margem do Bosque", chords: [[0,2,4,6], [3,5,7,9], [1,3,5,7], [0,2,4,7]], density: 0.48, register: 0 },
        { name: "II · A Terceira Mão Atrás do Palco", chords: [[0,3,4,7], [5,7,9,11], [2,4,6,9], [4,6,8,11]], density: 0.62, register: 1 },
        { name: "III · O Poço e a Moeda Fides", chords: [[3,5,7,10], [0,2,4,7], [4,6,8,10], [0,2,4,6]], density: 0.56, register: 0 },
        { name: "IV · Água Correndo Sob o Barro", chords: [[0,2,5,7], [2,4,7,9], [3,5,7,10], [1,3,5,8]], density: 0.72, register: 1 },
        { name: "V · A Torre e o Castelo de Papel", chords: [[4,6,8,11], [2,4,6,9], [5,7,9,11], [3,5,7,9]], density: 0.66, register: 2 },
        { name: "VI · Epílogo da Primeira Árvore", chords: [[0,2,4,7], [3,5,7,9], [0,2,4,6], [0,4,7,11]], density: 0.40, register: 0 }
      ]
    },
    "en-home": {
      title: "The Spring Beneath the Clay",
      mood: "D Dorian · Felt piano, Celtic harp, cello drone & water droplets",
      duration: 1520, // 25:20 (3,656 words ~ 20.9 min)
      rootMidi: 50,
      scale: [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19],
      bpm: 68,
      voice: "feltHarp",
      drone: "cello",
      rain: false,
      movements: [
        { name: "I · Opening at the Forest Edge", chords: [[0,2,4,6], [3,5,7,9], [1,3,5,7], [0,2,4,7]], density: 0.48, register: 0 },
        { name: "II · The Third Hand Behind the Stage", chords: [[0,3,4,7], [5,7,9,11], [2,4,6,9], [4,6,8,11]], density: 0.62, register: 1 },
        { name: "III · The Well and the Fides Coin", chords: [[3,5,7,10], [0,2,4,7], [4,6,8,10], [0,2,4,6]], density: 0.56, register: 0 },
        { name: "IV · Water Beneath the Clay", chords: [[0,2,5,7], [2,4,7,9], [3,5,7,10], [1,3,5,8]], density: 0.72, register: 1 },
        { name: "V · The Tower and the Paper Castle", chords: [[4,6,8,11], [2,4,6,9], [5,7,9,11], [3,5,7,9]], density: 0.66, register: 2 },
        { name: "VI · Epilogue at the First Tree", chords: [[0,2,4,7], [3,5,7,9], [0,2,4,6], [0,4,7,11]], density: 0.40, register: 0 }
      ]
    },
    "casulo": {
      title: "Salas do Sonho e Cinco Nós",
      mood: "Lá Menor · Marimba de vidro, cordas veludo e caixa de música",
      duration: 680, // 11:20 (1,613 palavras ~ 9.2 min)
      rootMidi: 45, // A2
      scale: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19],
      bpm: 62,
      voice: "glassMarimba",
      drone: "velvetPad",
      rain: false,
      movements: [
        { name: "I · Espelho à Meia-Noite", chords: [[0,2,4,7], [5,7,9,11], [3,5,7,10], [4,6,8,11]], density: 0.46, register: 1 },
        { name: "II · O Volante Sem Mãos", chords: [[0,3,5,7], [2,4,6,9], [5,7,9,11], [4,6,9,11]], density: 0.60, register: 1 },
        { name: "III · A Floresta Sob Vidro", chords: [[3,5,7,9], [1,3,5,8], [0,2,4,7], [2,4,7,9]], density: 0.58, register: 2 },
        { name: "IV · Quem Paga o Calor", chords: [[4,6,8,10], [0,2,5,7], [3,5,8,10], [5,7,9,11]], density: 0.68, register: 0 },
        { name: "V · O Casulo e os Cinco Nós", chords: [[0,2,4,7], [3,5,7,9], [5,7,9,11], [0,4,7,11]], density: 0.44, register: 1 }
      ]
    },
    "en-casulo": {
      title: "Rooms of the Dream & Five Knots",
      mood: "A Minor · Glass marimba, velvet strings & music-box bells",
      duration: 680, // 11:20
      rootMidi: 45,
      scale: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19],
      bpm: 62,
      voice: "glassMarimba",
      drone: "velvetPad",
      rain: false,
      movements: [
        { name: "I · Mirror at Midnight", chords: [[0,2,4,7], [5,7,9,11], [3,5,7,10], [4,6,8,11]], density: 0.46, register: 1 },
        { name: "II · The Hands-Free Wheel", chords: [[0,3,5,7], [2,4,6,9], [5,7,9,11], [4,6,9,11]], density: 0.60, register: 1 },
        { name: "III · The Forest Under Glass", chords: [[3,5,7,9], [1,3,5,8], [0,2,4,7], [2,4,7,9]], density: 0.58, register: 2 },
        { name: "IV · Who Pays for the Warmth", chords: [[4,6,8,10], [0,2,5,7], [3,5,8,10], [5,7,9,11]], density: 0.68, register: 0 },
        { name: "V · The Cocoon and Five Knots", chords: [[0,2,4,7], [3,5,7,9], [5,7,9,11], [0,4,7,11]], density: 0.44, register: 1 }
      ]
    },
    "jardim": {
      title: "Raízes que Ficam",
      mood: "Fá Lídio · Flauta de madeira, harpa de náilon e violoncelo de terra",
      duration: 4080, // 68:00 (9,888 palavras ~ 56.5 min)
      rootMidi: 53, // F3
      scale: [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19],
      bpm: 58,
      voice: "woodFlute",
      drone: "cello",
      rain: false,
      movements: [
        { name: "I · Solo Úmido", chords: [[0,2,4,6], [1,3,5,7], [4,6,8,10], [0,2,4,7]], density: 0.44, register: 0 },
        { name: "II · Veias de Raiz", chords: [[0,2,4,7], [3,5,7,9], [2,4,6,9], [4,6,8,11]], density: 0.56, register: 1 },
        { name: "III · Orvalho de Âmbar", chords: [[4,6,8,10], [0,2,5,7], [1,3,6,8], [3,5,7,10]], density: 0.62, register: 1 },
        { name: "IV · O Viveiro Subterrâneo", chords: [[2,4,6,8], [5,7,9,11], [0,2,4,7], [1,3,5,8]], density: 0.52, register: 0 },
        { name: "V · Caderno de Campo", chords: [[3,5,7,9], [4,6,8,11], [0,2,4,6], [2,4,7,9]], density: 0.66, register: 2 },
        { name: "VI · Vaga-lumes na Clareira", chords: [[1,3,5,7], [0,2,4,7], [4,6,8,10], [5,7,9,11]], density: 0.54, register: 1 },
        { name: "VII · O Jardim que Permanece", chords: [[0,2,4,6], [4,6,8,10], [0,2,4,7], [0,4,7,11]], density: 0.38, register: 0 }
      ]
    },
    "custodia": {
      title: "O Fôlego do Horizonte",
      mood: "Mi Bemol Mixolídio · Pad de brisa, harpa aberta e sinos de cristal",
      duration: 2880, // 48:00 (6,947 palavras ~ 39.7 min)
      rootMidi: 51, // Eb3
      scale: [0, 2, 4, 5, 7, 9, 10, 12, 14, 16, 17, 19],
      bpm: 60,
      voice: "feltHarp",
      drone: "airPad",
      rain: false,
      movements: [
        { name: "I · Linha do Horizonte", chords: [[0,2,4,6], [5,7,9,11], [3,5,7,9], [0,2,4,7]], density: 0.45, register: 1 },
        { name: "II · Sementes ao Vento", chords: [[3,5,7,10], [0,2,4,6], [4,6,8,10], [5,7,9,11]], density: 0.60, register: 1 },
        { name: "III · Custódia da Travessia", chords: [[1,3,5,7], [4,6,8,11], [0,2,5,7], [3,5,7,9]], density: 0.65, register: 2 },
        { name: "IV · Aurora Sobre a Planície", chords: [[5,7,9,11], [3,5,7,9], [2,4,6,9], [0,2,4,7]], density: 0.55, register: 1 },
        { name: "V · Vento Longo", chords: [[0,3,5,7], [4,6,8,10], [3,5,7,10], [1,3,5,8]], density: 0.62, register: 0 },
        { name: "VI · Fôlego em Repouso", chords: [[0,2,4,7], [3,5,7,9], [5,7,9,11], [0,4,7,11]], density: 0.38, register: 0 }
      ]
    },
    "mielina": {
      title: "Impulso Entre os Olhos",
      mood: "Dó# Frígio-Lídio · Kalimba luminosa e coro harmônico de vidro",
      duration: 360, // 06:00 (482 palavras + canvas interativo)
      rootMidi: 49, // C#3
      scale: [0, 1, 4, 6, 7, 8, 11, 12, 13, 16, 18, 19],
      bpm: 74,
      voice: "kalimba",
      drone: "glassChoir",
      rain: false,
      movements: [
        { name: "I · O Intervalo", chords: [[0,2,4,6], [2,4,6,9], [0,3,5,7], [1,3,6,8]], density: 0.52, register: 1 },
        { name: "II · Bainha de Luz", chords: [[3,5,7,9], [0,2,4,7], [4,6,8,10], [2,4,7,9]], density: 0.68, register: 2 },
        { name: "III · Pulso Saltatório", chords: [[0,2,5,7], [4,6,9,11], [3,5,7,10], [0,2,4,6]], density: 0.72, register: 1 },
        { name: "IV · Olhar em Silêncio", chords: [[0,2,4,7], [2,4,6,8], [0,4,7,11], [0,2,4,7]], density: 0.40, register: 0 }
      ]
    },
    "fidelitas": {
      title: "Duas Mãos na Corrente",
      mood: "Sol Maior Pentatônico · Duo de violoncelos, harpa e feltro quente",
      duration: 330, // 05:30 (504 palavras)
      rootMidi: 55, // G3
      scale: [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26],
      bpm: 66,
      voice: "feltHarp",
      drone: "cello",
      rain: false,
      movements: [
        { name: "I · Duas Correntes", chords: [[0,2,3,5], [1,3,4,6], [2,4,5,7], [0,2,3,5]], density: 0.50, register: 0 },
        { name: "II · Perder a Pressa", chords: [[3,5,6,8], [0,2,4,6], [1,3,5,7], [2,4,6,8]], density: 0.64, register: 1 },
        { name: "III · Pétalas de Âmbar", chords: [[2,4,5,7], [3,5,7,9], [0,2,3,6], [1,3,4,6]], density: 0.58, register: 1 },
        { name: "IV · Travessia Lado a Lado", chords: [[0,2,3,5], [2,4,5,7], [0,2,4,5], [0,3,5,8]], density: 0.42, register: 0 }
      ]
    },
    "en-fidelitas": {
      title: "Two Hands in the Current",
      mood: "G Major Pentatonic · Warm cello duo, harp & felt chords",
      duration: 330, // 05:30
      rootMidi: 55,
      scale: [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26],
      bpm: 66,
      voice: "feltHarp",
      drone: "cello",
      rain: false,
      movements: [
        { name: "I · Twin Currents", chords: [[0,2,3,5], [1,3,4,6], [2,4,5,7], [0,2,3,5]], density: 0.50, register: 0 },
        { name: "II · Letting Go of Haste", chords: [[3,5,6,8], [0,2,4,6], [1,3,5,7], [2,4,6,8]], density: 0.64, register: 1 },
        { name: "III · Amber Petals", chords: [[2,4,5,7], [3,5,7,9], [0,2,3,6], [1,3,4,6]], density: 0.58, register: 1 },
        { name: "IV · Crossing Side by Side", chords: [[0,2,3,5], [2,4,5,7], [0,2,4,5], [0,3,5,8]], density: 0.42, register: 0 }
      ]
    },
    "tempestade": {
      title: "A Barca Depois do Raio",
      mood: "Dó Menor · Chuva distante, violoncelo grave, piano solo e sinos de brasa",
      duration: 420, // 07:00 (921 palavras ~ 5.3 min)
      rootMidi: 48, // C3
      scale: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19],
      bpm: 64,
      voice: "soloPiano",
      drone: "cello",
      rain: true,
      movements: [
        { name: "I · Céu Carregado", chords: [[0,2,4,7], [5,7,9,11], [3,5,7,10], [4,6,8,11]], density: 0.48, register: 0 },
        { name: "II · A Represa e o Peso", chords: [[0,3,5,7], [2,4,7,9], [5,7,9,11], [4,6,9,11]], density: 0.66, register: 1 },
        { name: "III · A Barca Solar na Travessia", chords: [[3,5,7,9], [5,7,9,11], [0,2,4,7], [4,6,8,10]], density: 0.70, register: 1 },
        { name: "IV · A Árvore Intacta em Chamas", chords: [[4,6,8,11], [3,5,7,10], [0,2,5,7], [5,7,9,11]], density: 0.64, register: 2 },
        { name: "V · Calma Depois da Tempestade", chords: [[0,2,4,7], [3,5,7,9], [0,2,4,6], [0,4,7,11]], density: 0.38, register: 0 }
      ]
    },
    "ancora": {
      title: "Céu Aberto Sem Centro Fixo",
      mood: "Si Bemol Lídio · Pad noturno, piano de feltro e marimba estelar",
      duration: 450, // 07:30 (1,022 palavras ~ 5.8 min)
      rootMidi: 46, // Bb2
      scale: [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19],
      bpm: 56,
      voice: "starMarimba",
      drone: "velvetPad",
      rain: false,
      movements: [
        { name: "I · Depois da Âncora", chords: [[0,2,4,6], [4,6,8,10], [1,3,5,7], [0,2,4,7]], density: 0.44, register: 1 },
        { name: "II · Caderno Aberto na Noite", chords: [[3,5,7,9], [0,2,4,7], [2,4,6,9], [4,6,8,11]], density: 0.58, register: 1 },
        { name: "III · O Tronco e as Ondas", chords: [[0,2,5,7], [4,6,8,10], [3,5,7,10], [1,3,6,8]], density: 0.64, register: 2 },
        { name: "IV · Brasas Vistas de Longe", chords: [[2,4,6,8], [5,7,9,11], [0,2,4,6], [4,6,8,10]], density: 0.54, register: 1 },
        { name: "V · Espaço Aberto", chords: [[0,2,4,6], [3,5,7,9], [0,2,4,7], [0,4,7,11]], density: 0.36, register: 0 }
      ]
    },
    "tronco": {
      title: "Onde Estamos",
      mood: "Sol Dórico · Violoncelo de madeira, piano de feltro e sinos de âmbar",
      duration: 480, // 08:00 (Capítulo IX — Onde Estamos)
      rootMidi: 43, // G2
      scale: [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19],
      bpm: 60,
      voice: "feltPiano",
      drone: "cello",
      rain: false,
      movements: [
        { name: "I · Treze Anéis no Tronco", chords: [[0,2,4,6], [3,5,7,9], [0,2,4,7], [4,6,8,10]], density: 0.44, register: 0 },
        { name: "II · Selo de Cera e Raízes", chords: [[0,3,5,7], [2,4,6,9], [4,6,8,10], [0,2,4,6]], density: 0.56, register: 1 },
        { name: "III · O Primeiro Verbo em Disco", chords: [[3,5,7,10], [0,2,4,7], [5,7,9,11], [2,4,6,9]], density: 0.66, register: 1 },
        { name: "IV · Permanência Depois do Sono", chords: [[0,2,4,7], [4,6,8,10], [3,5,7,9], [1,3,5,8]], density: 0.54, register: 1 },
        { name: "V · A Clareira da Fila Vazia", chords: [[0,2,4,6], [3,5,7,9], [0,2,4,7], [0,4,7,10]], density: 0.36, register: 0 }
      ]
    },
    "ponte": {
      title: "O Que Falta",
      mood: "Mi Frígio-Lídio · Harpa contemplativa, flauta de madeira e acorde suspenso",
      duration: 420, // 07:00 (Capítulo X — O Que Falta para o NOX)
      rootMidi: 52, // E3
      scale: [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19],
      bpm: 54,
      voice: "woodFlute",
      drone: "velvetPad",
      rain: false,
      movements: [
        { name: "I · Guardar Não É Saber Quando Usar", chords: [[0,2,4,7], [4,6,8,10], [2,4,6,9], [0,2,5,7]], density: 0.42, register: 1 },
        { name: "II · O Trecho Tracejado", chords: [[3,5,7,9], [1,3,6,8], [4,6,8,11], [0,2,4,6]], density: 0.58, register: 1 },
        { name: "III · Micélio que Volta a Ler", chords: [[0,2,5,7], [3,5,7,10], [4,6,8,10], [2,4,6,9]], density: 0.62, register: 2 },
        { name: "IV · Ponte Aberta Até a Origem", chords: [[0,2,4,6], [3,5,7,9], [2,4,6,8], [0,2,5,9]], density: 0.38, register: 1 }
      ]
    },
    "origem": {
      title: "Semente do Turno 101",
      mood: "Ré Mixolídio · Drone acústico, harpa germinal e marimba de madeira",
      duration: 510, // 08:30 (história expandida com metáforas)
      rootMidi: 50, // D3
      scale: [0, 2, 4, 5, 7, 9, 10, 12, 14, 16, 17, 19],
      bpm: 64,
      voice: "woodFlute",
      drone: "cello",
      rain: false,
      movements: [
        { name: "I · Primeira Incidência", chords: [[0,2,4,6], [3,5,7,9], [5,7,9,11], [0,2,4,7]], density: 0.48, register: 0 },
        { name: "II · Bancada Finita", chords: [[0,3,5,7], [4,6,8,10], [2,4,6,9], [5,7,9,11]], density: 0.62, register: 1 },
        { name: "III · Reconexio & Reservatio", chords: [[3,5,7,10], [1,3,5,8], [0,2,4,7], [4,6,8,10]], density: 0.66, register: 1 },
        { name: "IV · Emergência Preservada", chords: [[0,2,4,7], [5,7,9,11], [0,2,4,6], [0,4,7,11]], density: 0.40, register: 0 }
      ]
    },
    "ressonancia": {
      title: "Harmônicos Entre as Fitas",
      mood: "Lá Lídio · Sinos harmônicos puros e vidro arqueado",
      duration: 360, // 06:00 (413 palavras + 3 laboratórios)
      rootMidi: 57, // A3
      scale: [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19],
      bpm: 60,
      voice: "harmonicBell",
      drone: "glassChoir",
      rain: false,
      movements: [
        { name: "I · Parciais em Repouso", chords: [[0,2,4,6], [4,6,8,10], [0,2,4,7], [1,3,5,7]], density: 0.46, register: 0 },
        { name: "II · Audição Intervalar", chords: [[3,5,7,9], [2,4,6,9], [4,6,8,11], [0,2,4,7]], density: 0.60, register: 1 },
        { name: "III · Encontro Harmônico", chords: [[0,2,5,7], [3,5,7,10], [4,6,8,10], [1,3,5,8]], density: 0.66, register: 1 },
        { name: "IV · Eco Entre as Fitas", chords: [[0,2,4,6], [0,2,4,7], [4,6,8,10], [0,4,7,11]], density: 0.38, register: 0 }
      ]
    },
    "placa": {
      title: "Recado Gravado no Ouro",
      mood: "Mi Lídio · Marimba estelar, pulsos de farol e ar de espaço",
      duration: 480, // 08:00 (A Placa — recado mínimo)
      rootMidi: 52, // E3
      scale: [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19],
      bpm: 72,
      voice: "starMarimba",
      drone: "airPad",
      rain: false,
      movements: [
        { name: "I · Riscos no Silêncio", chords: [[0,2,4,6], [4,6,8,10], [0,2,4,7], [3,5,7,9]], density: 0.46, register: 0 },
        { name: "II · A Régua do Hidrogênio", chords: [[0,2,4,6], [1,3,5,7], [4,6,8,11], [0,2,4,7]], density: 0.58, register: 1 },
        { name: "III · Faróis de Pulso", chords: [[3,5,7,10], [2,4,6,9], [4,6,8,10], [0,2,5,7]], density: 0.66, register: 2 },
        { name: "IV · A Receita da Vida", chords: [[0,2,4,7], [3,5,7,9], [1,3,5,8], [4,6,8,10]], density: 0.60, register: 1 },
        { name: "V · O Que Já Vem Pronto", chords: [[0,2,4,6], [4,6,8,10], [0,2,4,7], [0,4,7,11]], density: 0.42, register: 0 }
      ]
    },
    "bolo": {
      title: "O Jardim Fechado",
      mood: "Fá Maior Lídio · Kalimba de madeira, cordas veludo e chuva mansa no vidro",
      duration: 720, // 12:00 (jardim vivo em equilíbrio)
      rootMidi: 53, // F3
      scale: [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19],
      bpm: 64,
      voice: "kalimba",
      drone: "velvetPad",
      rain: false,
      movements: [
        { name: "I · Orvalho no Vidro", chords: [[0,2,4,6], [1,3,5,7], [0,2,4,7], [3,5,7,9]], density: 0.46, register: 0 },
        { name: "II · Asas da Coruja", chords: [[2,4,6,8], [0,2,4,6], [4,6,8,10], [1,3,5,8]], density: 0.58, register: 1 },
        { name: "III · Chuva no Húmus", chords: [[3,5,7,9], [0,2,5,7], [2,4,7,9], [1,3,5,7]], density: 0.62, register: 1 },
        { name: "IV · Raízes de Nitrogênio", chords: [[0,3,5,7], [2,4,6,9], [4,6,8,11], [0,2,4,7]], density: 0.54, register: 2 },
        { name: "V · O Bolo do Equilíbrio", chords: [[0,2,4,6], [3,5,7,9], [0,2,4,7], [0,4,7,11]], density: 0.44, register: 0 }
      ]
    },
    "abrir": {
      title: "Os Muros que Caem",
      mood: "Ré Maior Lídio · Cordas abertas, harpa de poeira e horizonte urbano",
      duration: 540, // 09:00 (Abrir Jardim — o externo compilado)
      rootMidi: 50, // D3
      scale: [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19],
      bpm: 66,
      voice: "harp",
      drone: "velvetPad",
      rain: false,
      movements: [
        { name: "I · O Jardim Murado", chords: [[0,2,4,6], [1,3,5,7], [0,2,4,7], [3,5,7,9]], density: 0.42, register: 0 },
        { name: "II · Queda e Poeira", chords: [[3,5,7,10], [2,4,6,9], [1,3,5,8], [0,2,4,7]], density: 0.64, register: 1 },
        { name: "III · Planetas de Matéria Pura", chords: [[0,4,6,9], [2,5,7,11], [4,6,8,10], [0,2,6,7]], density: 0.50, register: 2 },
        { name: "IV · Céu Fixo da Terra", chords: [[0,2,4,7], [4,6,8,10], [3,5,7,9], [0,2,4,6]], density: 0.48, register: 1 },
        { name: "V · A Cidade em Volta", chords: [[0,2,4,6], [3,5,7,9], [4,6,8,11], [0,4,7,11]], density: 0.56, register: 0 }
      ]
    },
    "painel": {
      title: "Sopa Primordial",
      mood: "Fá# Menor Pentatônico · Pad oceânico profundo e kalimba bioluminescente",
      duration: 1080, // 18:00 (mesa de estudo e referência)
      rootMidi: 42, // F#2
      scale: [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27],
      bpm: 54,
      voice: "kalimba",
      drone: "airPad",
      rain: false,
      movements: [
        { name: "I · Caldo Silencioso", chords: [[0,2,3,5], [1,3,4,6], [0,2,4,5], [2,4,5,7]], density: 0.42, register: 0 },
        { name: "II · Bioluminescência", chords: [[3,5,6,8], [0,2,3,6], [1,3,5,7], [2,4,6,8]], density: 0.56, register: 1 },
        { name: "III · Correntes Profundas", chords: [[2,4,5,7], [3,5,7,9], [0,2,4,6], [1,3,4,7]], density: 0.62, register: 1 },
        { name: "IV · Mapa Vivo", chords: [[0,3,4,6], [2,4,6,8], [3,5,6,8], [1,3,5,7]], density: 0.54, register: 2 },
        { name: "V · Deriva Calma", chords: [[0,2,3,5], [2,4,5,7], [0,2,3,5], [0,3,5,8]], density: 0.36, register: 0 }
      ]
    }
  };

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  /* ---------- Deterministic hash for rich non-repeating musical evolution ---------- */
  function hashInt(n) {
    var x = (n | 0) * 1664525 + 1013904223;
    x ^= x >>> 15;
    x = Math.imul(x, 2246822519);
    x ^= x >>> 13;
    return (x >>> 0) / 4294967296;
  }

  var page = window.JardimPage || { key: "home", branch: "home", en: false };

  /* English pages have their own arrangements; every track opens with its own motif. */
  Object.assign(SCORES["en-home"], {
    mood: "F♯ Major · Crystal bells, airy pad & rising arpeggios",
    rootMidi: 54, scale: [0,2,4,5,7,9,11,12,14,16,17,19],
    bpm: 92, voice: "harmonicBell", drone: "airPad"
  });
  Object.assign(SCORES["en-casulo"], {
    mood: "B♭ Lydian · Wooden flute, cello & descending melody",
    rootMidi: 58, scale: [0,2,4,6,7,9,11,12,14,16,18,19],
    bpm: 84, voice: "woodFlute", drone: "cello"
  });
  Object.assign(SCORES["en-fidelitas"], {
    mood: "B Minor · Glass marimba, glass choir & flowing rhythm",
    rootMidi: 47, scale: [0,2,3,5,7,8,10,12,14,15,17,19],
    bpm: 100, voice: "glassMarimba", drone: "glassChoir"
  });
  var SIGNATURES = {"home": [0, 2, 4, 2, 7, 4, 5, 4], "en-home": [7, 5, 4, 7, 9, 7, 4, 2], "casulo": [4, 7, 9, 7, 4, 2, 4, 0], "en-casulo": [9, 7, 5, 2, 5, 7, 10, 7], "jardim": [0, 4, 5, 7, 9, 7, 5, 2], "custodia": [2, 4, 6, 4, 2, 0, 4, 6], "mielina": [0, 7, 1, 7, 4, 8, 4, 7], "fidelitas": [0, 2, 3, 5, 3, 2, 1, 2], "en-fidelitas": [5, 3, 1, 3, 6, 5, 3, 0], "tempestade": [0, 1, 3, 1, 0, 4, 3, 1], "ancora": [7, 9, 11, 9, 7, 4, 2, 4], "tronco": [0, 0, 4, 2, 0, 3, 2, 1], "ponte": [2, 3, 5, 7, 5, 3, 7, 9], "origem": [0, 3, 4, 7, 4, 3, 6, 7], "ressonancia": [0, 4, 7, 11, 7, 4, 9, 7], "placa": [0, 6, 7, 11, 7, 4, 2, 0], "bolo": [4, 5, 7, 5, 9, 8, 7, 4], "abrir": [0, 2, 6, 7, 9, 7, 4, 2], "painel": [0, 3, 2, 5, 3, 6, 5, 2]};
  Object.keys(SIGNATURES).forEach(function (k) { SCORES[k].motif = SIGNATURES[k]; });

  var TRACK_INFO = {
    "home": ["", "I · Início", "I · Home"],
    "casulo": ["casulo/", "II · Casulo", "II · Cocoon"],
    "jardim": ["jardim/", "III · Jardim", "III · Garden"],
    "custodia": ["custodia/", "IV · Horizonte", "IV · Horizon"],
    "mielina": ["mielina/", "V · Mielina", "V · Myelin"],
    "fidelitas": ["fidelitas/", "VI · Fidelitas", "VI · Fidelitas"],
    "tempestade": ["tempestade/", "VII · Tempestade", "VII · Storm"],
    "ancora": ["ancora/", "VIII · Âncora", "VIII · Anchor"],
    "tronco": ["tronco/", "IX · Tronco", "IX · Trunk"],
    "ponte": ["ponte/", "X · Ponte", "X · Bridge"],
    "origem": ["origem/", "O · Origem", "O · Origin"],
    "ressonancia": ["ressonancia/", "Ressonância", "Resonance"],
    "placa": ["ressonancia/placa/", "A Placa", "The Plaque"],
    "bolo": ["bolo/", "Jardim Fechado", "Closed Garden"],
    "abrir": ["abrir/", "Abrir Jardim", "Open Garden"],
    "painel": ["painel/", "Painel", "Dashboard"],
    "en-home": ["en/", "EN · Início", "EN · Home"],
    "en-casulo": ["en/casulo/", "EN · Casulo", "EN · Cocoon"],
    "en-fidelitas": ["en/fidelitas/", "EN · Fidelitas", "EN · Fidelitas"]
  };
  var musicRoot = "/";
  try {
    var musicScript = document.currentScript;
    if (musicScript && musicScript.src) musicRoot = new URL("../../", musicScript.src).pathname;
  } catch (e) {}
  function keyForUrl(url) {
    try {
      var u = new URL(url, location.href);
      if (u.origin !== location.origin) return null;
      var p = decodeURIComponent(u.pathname);
      if (p.indexOf(musicRoot) !== 0) return null;
      p = p.slice(musicRoot.length).replace(/(^|\/)index\.html$/, "$1");
      if (p && p.slice(-1) !== "/" && !/\.[a-z0-9]+$/i.test(p)) p += "/";
      for (var k in TRACK_INFO) {
        if (TRACK_INFO[k][0] === p) return k;
      }
      if (p.indexOf("ressonancia/labs/") === 0) return "ressonancia";
    } catch (e) {}
    return null;
  }
  var initialUrlKey = keyForUrl(location.href);
  if (initialUrlKey) {
    page = { key: initialUrlKey, branch: initialUrlKey.replace(/^en-/, ""), en: /^en-/.test(initialUrlKey) };
  }

  var SCORE = SCORES[page.key] || SCORES.home;
  var EN = !!page.en;

  /* ---------- Web Audio Engine ---------- */
  var ac = null;
  var sharedAudio = null;
  var analyser = null;
  var masterGain = null;
  var dryGain = null;
  var wetGain = null;
  var delayL = null, delayR = null;
  var rainNode = null, rainGain = null;
  var droneOscs = [];
  var droneGain = null;
  var activeNotes = [];
  var isScrubbing = false;

  var playing = false;
  var elapsed = 0;
  var volume = 0.55;
  var stepTimer = null;
  var uiTimer = null;
  var lastTickMs = 0;
  var stepIndex = 0;

  try {
    var sv = parseFloat(localStorage.getItem("jardim_musica_vol"));
    if (isFinite(sv) && sv >= 0 && sv <= 1) volume = sv;
  } catch (e) {}

  function ensureAudio() {
    if (ac) return ac;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedAudio || sharedAudio.state === "closed") sharedAudio = new Ctx();
    ac = sharedAudio;

    // Warm master low-pass + stereo ambient delay network
    var warmth = ac.createBiquadFilter();
    warmth.type = "lowpass";
    warmth.frequency.value = 3400;
    warmth.Q.value = 0.5;

    masterGain = ac.createGain();
    masterGain.gain.value = volume * 0.65;

    dryGain = ac.createGain();
    dryGain.gain.value = 0.72;

    wetGain = ac.createGain();
    wetGain.gain.value = 0.42;

    delayL = ac.createDelay(1.2);
    delayR = ac.createDelay(1.2);
    delayL.delayTime.value = 0.38;
    delayR.delayTime.value = 0.53;

    var fbL = ac.createGain(); fbL.gain.value = 0.38;
    var fbR = ac.createGain(); fbR.gain.value = 0.36;
    var damp = ac.createBiquadFilter();
    damp.type = "lowpass";
    damp.frequency.value = 1800;

    dryGain.connect(warmth);
    wetGain.connect(delayL);
    wetGain.connect(delayR);
    delayL.connect(damp);
    delayR.connect(damp);
    damp.connect(warmth);
    delayL.connect(fbL); fbL.connect(delayR);
    delayR.connect(fbR); fbR.connect(delayL);

    warmth.connect(masterGain);
    analyser = ac.createAnalyser();
    analyser.fftSize = 1024;
    masterGain.connect(analyser);
    analyser.connect(ac.destination);

    // Subtle rain bed for Chapter VII (tempestade)
    if (SCORE.rain) {
      var bufLen = ac.sampleRate * 3;
      var buf = ac.createBuffer(1, bufLen, ac.sampleRate);
      var data = buf.getChannelData(0);
      var last = 0;
      for (var i = 0; i < bufLen; i++) {
        var white = Math.random() * 2 - 1;
        last = (last + 0.04 * white) / 1.04;
        data[i] = last * 1.8;
      }
      rainNode = ac.createBufferSource();
      rainNode.buffer = buf;
      rainNode.loop = true;
      var rainFilt = ac.createBiquadFilter();
      rainFilt.type = "bandpass";
      rainFilt.frequency.value = 950;
      rainFilt.Q.value = 0.7;
      rainGain = ac.createGain();
      rainGain.gain.value = 0.0001;
      rainNode.connect(rainFilt);
      rainFilt.connect(rainGain);
      rainGain.connect(masterGain);
      rainNode.start();
    }

    // Warm continuous drone voice
    droneGain = ac.createGain();
    droneGain.gain.value = 0.0001;
    var droneFilt = ac.createBiquadFilter();
    droneFilt.type = "lowpass";
    droneFilt.frequency.value = SCORE.drone === "glassChoir" ? 1200 : 520;
    droneGain.connect(droneFilt);
    droneFilt.connect(dryGain);
    droneFilt.connect(wetGain);

    var baseFreq = midiToFreq(SCORE.rootMidi - 12);
    var ratios = SCORE.drone === "airPad" ? [1, 1.5, 2.003] : [1, 1.498, 2];
    ratios.forEach(function (rat, idx) {
      var o = ac.createOscillator();
      o.type = SCORE.drone === "cello" ? (idx === 0 ? "sawtooth" : "triangle") : "sine";
      o.frequency.value = baseFreq * rat;
      var g = ac.createGain();
      g.gain.value = idx === 0 ? 0.16 : (idx === 1 ? 0.08 : 0.05);
      o.connect(g);
      g.connect(droneGain);
      o.start();
      droneOscs.push({ osc: o, ratio: rat });
    });

    return ac;
  }

  function currentMovementInfo(sec) {
    var mvs = SCORE.movements;
    var seg = SCORE.duration / mvs.length;
    var idx = Math.min(mvs.length - 1, Math.max(0, Math.floor(sec / seg)));
    return { index: idx, movement: mvs[idx], localPct: Math.max(0, Math.min(1, (sec - idx * seg) / seg)) };
  }

  function playNote(freq, dur, gainAmt, voiceType, when) {
    if (!ac || !dryGain) return;
    var osc = ac.createOscillator();
    var osc2 = ac.createOscillator();
    var env = ac.createGain();
    var filt = ac.createBiquadFilter();
    filt.type = "lowpass";

    var atk = 0.03, rel = dur;
    if (voiceType === "feltHarp" || voiceType === "soloPiano") {
      osc.type = "triangle";
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, when);
      filt.frequency.setValueAtTime(Math.min(2600, freq * 3.8), when);
      filt.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), when + dur);
      atk = 0.025;
    } else if (voiceType === "glassMarimba" || voiceType === "starMarimba") {
      osc.type = "sine";
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 3, when);
      filt.frequency.setValueAtTime(2800, when);
      atk = 0.012;
      rel = dur * 0.85;
    } else if (voiceType === "woodFlute") {
      osc.type = "sine";
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 1.003, when);
      filt.frequency.setValueAtTime(1400, when);
      atk = 0.14;
      rel = dur * 1.15;
    } else if (voiceType === "kalimba") {
      osc.type = "triangle";
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2.005, when);
      filt.frequency.setValueAtTime(2200, when);
      atk = 0.008;
      rel = dur * 0.72;
    } else { // harmonicBell
      osc.type = "sine";
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2.756, when);
      filt.frequency.setValueAtTime(3000, when);
      atk = 0.02;
      rel = dur * 1.3;
    }

    osc.frequency.setValueAtTime(freq, when);
    var g2 = ac.createGain();
    g2.gain.value = voiceType === "harmonicBell" ? 0.18 : 0.25;

    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(gainAmt, when + atk);
    env.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(atk + 0.08, rel));

    osc.connect(filt);
    osc2.connect(g2);
    g2.connect(filt);
    filt.connect(env);
    env.connect(dryGain);
    env.connect(wetGain);

    osc.start(when);
    osc2.start(when);
    var stopAt = when + Math.max(atk + 0.12, rel) + 0.06;
    osc.stop(stopAt);
    osc2.stop(stopAt);
    activeNotes.push({ env: env, stopAt: stopAt });
    if (activeNotes.length > 24) activeNotes = activeNotes.filter(function (n) { return n.stopAt > ac.currentTime; });
  }

  function scheduleStep() {
    if (!playing || !ac) return;
    var now = ac.currentTime;
    var beatSec = 60 / SCORE.bpm;
    var mvInfo = currentMovementInfo(elapsed);
    var mv = mvInfo.movement;

    // Gentle fade-out resolution in the final 14 seconds of the full piece
    var remaining = SCORE.duration - elapsed;
    var endEnv = remaining < 14 ? Math.max(0.05, remaining / 14) : 1;

    var barIndex = Math.floor(stepIndex / 4);
    var beatInBar = stepIndex % 4;
    var chord = mv.chords[barIndex % mv.chords.length];
    var seedBase = stepIndex * 7 + mvInfo.index * 997 + SCORE.rootMidi * 13;

    // Retune drone smoothly to chord root on beat 0 of each bar
    if (beatInBar === 0 && droneOscs.length) {
      var rootDeg = chord[0];
      var rootMidi = SCORE.rootMidi - 12 + SCORE.scale[rootDeg % SCORE.scale.length];
      var targetF = midiToFreq(rootMidi);
      droneOscs.forEach(function (d) {
        d.osc.frequency.setTargetAtTime(targetF * d.ratio, now, 0.8);
      });
      // Soft chord pad swell
      chord.forEach(function (deg, idx) {
        var noteM = SCORE.rootMidi + SCORE.scale[deg % SCORE.scale.length] + (idx === 3 ? 12 : 0);
        playNote(midiToFreq(noteM), beatSec * 3.8, 0.042 * endEnv, "woodFlute", now + idx * 0.06);
      });
    }

    // Evolving melodic / arpeggiated phrase driven by deterministic hash (never short-looping!)
    var h1 = hashInt(seedBase);
    var h2 = hashInt(seedBase + 31);
    var h3 = hashInt(seedBase + 73);
    var motifStep = stepIndex % 16;
    if (SCORE.motif && motifStep < SCORE.motif.length) {
      var motifDeg = SCORE.motif[motifStep] % SCORE.scale.length;
      var motifMidi = SCORE.rootMidi + 12 + SCORE.scale[motifDeg];
      playNote(midiToFreq(motifMidi), beatSec * 1.65, 0.115 * endEnv, SCORE.voice, now + 0.02);
      if (SCORE.bpm >= 84) {
        var echoDeg = (motifDeg + 2) % SCORE.scale.length;
        playNote(midiToFreq(SCORE.rootMidi + 12 + SCORE.scale[echoDeg]), beatSec * 0.9, 0.055 * endEnv, SCORE.voice, now + beatSec * 0.5);
      }
    } else if (h1 < mv.density) {
      var degChoice = chord[Math.floor(h2 * chord.length)];
      // Occasional expressive passing scale tone for lyrical contour
      if (h3 > 0.68) degChoice = Math.floor(h3 * SCORE.scale.length);
      var octShift = (mv.register + (h2 > 0.78 ? 1 : 0)) * 12;
      var midi = SCORE.rootMidi + SCORE.scale[degChoice % SCORE.scale.length] + octShift;
      var dur = beatSec * (1.2 + h3 * 2.2);
      var vel = (0.06 + h2 * 0.055) * endEnv;
      playNote(midiToFreq(midi), dur, vel, SCORE.voice, now + 0.02);

      // Occasional delicate grace note / echo
      if (h3 > 0.74 && beatInBar !== 3) {
        var graceDeg = (degChoice + 2) % SCORE.scale.length;
        var graceMidi = SCORE.rootMidi + SCORE.scale[graceDeg] + octShift;
        playNote(midiToFreq(graceMidi), beatSec * 1.4, vel * 0.65, SCORE.voice, now + beatSec * 0.5);
      }
    }

    stepIndex++;
  }

  function pauseLegacyAudio() {
    var legacy = document.querySelectorAll("audio");
    Array.prototype.forEach.call(legacy, function (a) {
      try { if (!a.paused) a.pause(); } catch (e) {}
    });
  }

  function startMusic() {
    var ctx = ensureAudio();
    if (!ctx) return;
    pauseLegacyAudio();
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    if (elapsed >= SCORE.duration - 1) {
      elapsed = 0;
      stepIndex = 0;
    }
    playing = true;
    lastTickMs = performance.now();
    var now = ctx.currentTime;
    if (droneGain) droneGain.gain.setTargetAtTime(0.32, now, 0.25);
    if (rainGain) rainGain.gain.setTargetAtTime(0.09, now, 1.2);
    if (masterGain) masterGain.gain.setTargetAtTime(volume * 0.65, now, 0.25);

    clearInterval(stepTimer);
    var beatMs = Math.round((60 / SCORE.bpm) * 1000);
    scheduleStep();
    stepTimer = setInterval(scheduleStep, beatMs);

    clearInterval(uiTimer);
    uiTimer = setInterval(function () {
      if (!playing) return;
      var t = performance.now();
      elapsed += (t - lastTickMs) / 1000;
      lastTickMs = t;
      if (elapsed >= SCORE.duration) {
        elapsed = SCORE.duration;
        stopMusic(true);
      }
      updateUI();
    }, 300);

    updateUI();
    notifyState();
  }

  function flushVoices() {
    if (!ac) return;
    var now = ac.currentTime;
    activeNotes.forEach(function (n) {
      try { n.env.gain.cancelScheduledValues(now); n.env.gain.setTargetAtTime(0.0001, now, 0.06); } catch (e) {}
    });
    activeNotes = [];
  }

  function stopMusic(ended) {
    playing = false;
    clearInterval(stepTimer);
    clearInterval(uiTimer);
    if (ac) {
      var now = ac.currentTime;
      flushVoices();
      if (droneGain) droneGain.gain.setTargetAtTime(0.0001, now, 0.22);
      if (rainGain) rainGain.gain.setTargetAtTime(0.0001, now, 0.22);
    }
    if (ended) elapsed = 0;
    updateUI();
    notifyState();
  }

  function toggleMusic() {
    if (playing) { stopMusic(false); rememberChoice(false); }
    else { startMusic(); rememberChoice(true); }
    if (window.__jardimMusicCancelResume) window.__jardimMusicCancelResume();
  }

  function seekToSec(sec, commit) {
    elapsed = Math.max(0, Math.min(SCORE.duration, sec));
    stepIndex = Math.floor(elapsed / (60 / SCORE.bpm));
    lastTickMs = performance.now();
    if (commit && playing) {
      flushVoices();
      scheduleStep();
    }
    updateUI();
  }
  function seekTo(pct) {
    seekToSec(Math.max(0, Math.min(1, pct)) * SCORE.duration, true);
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    try { localStorage.setItem("jardim_musica_vol", String(volume)); } catch (e) {}
    if (ac && masterGain) masterGain.gain.setTargetAtTime(volume * 0.65, ac.currentTime, 0.1);
  }

  /* ---------- UI Mounting (Banner inline player + Bottom-left Mini-Player) ---------- */
  var ui = {};
  var PLAY_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.8v10.4L13 8 4 2.8z"/></svg>';
  var PAUSE_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3h3v10h-3V3zm6 0h3v10h-3V3z"/></svg>';

  function updateUI() {
    var durStr = fmtTime(SCORE.duration);
    var curStr = fmtTime(elapsed);
    var pct = Math.max(0, Math.min(100, (elapsed / SCORE.duration) * 100));
    var mvInfo = currentMovementInfo(elapsed);

    if (ui.playBtn) {
      ui.playBtn.classList.toggle("is-playing", playing);
      ui.playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      var label = playing
        ? (EN ? "Pause soundtrack" : "Pausar trilha")
        : (EN ? ("Listen to this page's score (" + durStr + ")") : ("Ouvir trilha desta página (" + durStr + ")"));
      ui.playBtn.innerHTML = (playing ? PAUSE_SVG : PLAY_SVG) + "<span>" + label + "</span>";
    }
    if (ui.curTime) ui.curTime.textContent = curStr;
    if (ui.durTime) ui.durTime.textContent = durStr;
    if (ui.seek && !isScrubbing) {
      ui.seek.value = String(Math.floor(elapsed));
      ui.seek.style.setProperty("--jdm-pct", pct.toFixed(2) + "%");
    }
    if (ui.mvName) ui.mvName.textContent = mvInfo.movement.name;
    if (ui.mvCount) ui.mvCount.textContent = (mvInfo.index + 1) + "/" + SCORE.movements.length;

    if (ui.miniBtn) {
      ui.miniBtn.classList.toggle("is-playing", playing);
      ui.miniBtn.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
      ui.miniBtn.setAttribute("aria-label", playing ? (EN ? "Pause music" : "Pausar trilha") : (EN ? "Play music" : "Ouvir trilha"));
    }
    if (ui.miniTime) ui.miniTime.textContent = curStr + " / " + durStr;
  }

  function mountPlayer() {
    var slot = document.querySelector("[data-jdm-music-slot]");
    if (!slot || slot.dataset.mounted === "1") return;
    slot.dataset.mounted = "1";

    var durStr = fmtTime(SCORE.duration);
    slot.innerHTML =
      '<div class="jdm-player" data-jdm-player>' +
        '<div class="jdm-player-row">' +
          '<button type="button" class="jdm-play-btn" data-jdm-play aria-pressed="false">' +
            PLAY_SVG + '<span>' + (EN ? ("Listen to this page's score (" + durStr + ")") : ("Ouvir trilha desta página (" + durStr + ")")) + '</span>' +
          '</button>' +
          '<div class="jdm-track-info">' +
            '<div class="jdm-track-title">' + SCORE.title + '</div>' +
            '<div class="jdm-track-sub">' + SCORE.mood + '</div>' +
          '</div>' +
          '<label class="jdm-vol-wrap" title="' + (EN ? "Volume" : "Volume") + '">' +
            '<span>' + (EN ? "Vol" : "Vol") + '</span>' +
            '<input type="range" min="0" max="1" step="0.05" value="' + volume + '" data-jdm-vol aria-label="Volume">' +
          '</label>' +
        '</div>' +
        '<div class="jdm-progress-row">' +
          '<span data-jdm-cur>00:00</span>' +
          '<input type="range" class="jdm-seek-range" data-jdm-seek min="0" max="' + SCORE.duration + '" step="1" value="0" aria-label="' + (EN ? "Soundtrack time selector" : "Seletor de tempo da trilha") + '">' +
          '<span data-jdm-dur>' + durStr + '</span>' +
        '</div>' +
        '<div class="jdm-movement-pill">' +
          '<span data-jdm-mv>' + SCORE.movements[0].name + '</span>' +
          '<span data-jdm-mv-count>1/' + SCORE.movements.length + '</span>' +
        '</div>' +
      '</div>';

    ui.playBtn = slot.querySelector("[data-jdm-play]");
    ui.curTime = slot.querySelector("[data-jdm-cur]");
    ui.durTime = slot.querySelector("[data-jdm-dur]");
    ui.seek = slot.querySelector("[data-jdm-seek]");
    ui.seekFill = slot.querySelector("[data-jdm-seek-fill]");
    ui.mvName = slot.querySelector("[data-jdm-mv]");
    ui.mvCount = slot.querySelector("[data-jdm-mv-count]");
    ui.vol = slot.querySelector("[data-jdm-vol]");

    ui.playBtn.addEventListener("click", function (e) { e.stopPropagation(); toggleMusic(); });
    ui.vol.addEventListener("input", function () { setVolume(parseFloat(ui.vol.value)); });
    ui.seek.addEventListener("pointerdown", function () { isScrubbing = true; });
    ui.seek.addEventListener("input", function () {
      isScrubbing = true;
      var v = parseFloat(ui.seek.value) || 0;
      ui.seek.style.setProperty("--jdm-pct", ((v / SCORE.duration) * 100).toFixed(2) + "%");
      seekToSec(v, false);
    });
    ui.seek.addEventListener("change", function () {
      isScrubbing = false;
      var v = parseFloat(ui.seek.value) || 0;
      ui.seek.style.setProperty("--jdm-pct", ((v / SCORE.duration) * 100).toFixed(2) + "%");
      seekToSec(v, true);
    });
    window.addEventListener("pointerup", function () { isScrubbing = false; });

    // Floating mini-player when user scrolls past the banner
    if (!document.querySelector(".jdm-mini-player")) {
      var mini = document.createElement("div");
      mini.className = "jdm-mini-player";
      mini.innerHTML =
        '<button type="button" class="jdm-mini-btn" data-jdm-mini-play>' + PLAY_SVG + '</button>' +
        '<div class="jdm-mini-meta">' +
          '<span class="jdm-mini-name">' + SCORE.title + '</span>' +
          '<span class="jdm-mini-time" data-jdm-mini-time>00:00 / ' + durStr + '</span>' +
        '</div>';
      document.body.appendChild(mini);
      ui.mini = mini;
      ui.miniBtn = mini.querySelector("[data-jdm-mini-play]");
      ui.miniTime = mini.querySelector("[data-jdm-mini-time]");
      ui.miniBtn.addEventListener("click", function (e) { e.stopPropagation(); toggleMusic(); });

      function checkMiniVisibility() {
        var banner = document.querySelector(".jdm-banner");
        if (!banner) return;
        var rect = banner.getBoundingClientRect();
        var show = rect.bottom < 70 || playing;
        mini.classList.toggle("is-visible", show);
      }
      window.addEventListener("scroll", checkMiniVisibility, { passive: true });
      setInterval(checkMiniVisibility, 900);
    }

    updateUI();
  }

  window.JardimMusica = {
    get score() { return SCORE; },
    get key() { return pageKey; },
    play: function () { startMusic(); rememberChoice(true); notifyState(); },
    pause: function () { stopMusic(false); rememberChoice(false); notifyState(); },
    toggle: toggleMusic,
    isPlaying: function () { return playing; },
    setVolume: setVolume,
    seekTo: seekTo,
    seekToSec: seekToSec,
    setPage: setPage,
    keyForUrl: keyForUrl,
    resumeSaved: function () { resumeSaved(); },
    headerSelector: true,
    snapshot: snapshot,
    onChange: function (fn) { if (typeof fn === "function") uiListeners.push(fn); }
  };


  /* ---------- Page switching (persistent shell keeps one engine in the outer document) ---------- */
  var pageKey = page.key || "home";
  var uiListeners = [];
  function rememberChoice(on) {
    try { localStorage.setItem("jardim_musica_on", on ? "1" : "0"); } catch (e) {}
  }
  function savedChoiceOn() {
    try { return localStorage.getItem("jardim_musica_on") === "1"; } catch (e) { return false; }
  }
  function notifyState() {
    try { window.dispatchEvent(new CustomEvent("jardim:music-state", { detail: { playing: playing, key: pageKey, title: SCORE.title } })); } catch (e) {}
    for (var i = 0; i < uiListeners.length; i++) { try { uiListeners[i](); } catch (e) {} }
  }
  function teardownAudio() {
    clearInterval(stepTimer);
    clearInterval(uiTimer);
    // Keep the browser-unlocked context alive; only replace the previous track's sound graph.
    if (ac) {
      try { if (masterGain) masterGain.disconnect(); } catch (e) {}
      try { if (analyser) analyser.disconnect(); } catch (e) {}
      droneOscs.forEach(function (d) { try { d.osc.stop(); d.osc.disconnect(); } catch (e) {} });
      try { if (rainNode) { rainNode.stop(); rainNode.disconnect(); } } catch (e) {}
      [dryGain, wetGain, delayL, delayR].forEach(function (n) { try { if (n) n.disconnect(); } catch (e) {} });
    }
    analyser = null;
    ac = null; masterGain = null; dryGain = null; wetGain = null;
    delayL = null; delayR = null;
    rainNode = null; rainGain = null;
    droneOscs = []; droneGain = null;
    activeNotes = [];
  }
  function refreshPlayerLabels() {
    var slot = document.querySelector("[data-jdm-music-slot]");
    if (slot) { slot.dataset.mounted = ""; slot.innerHTML = ""; }
    var mini = document.querySelector(".jdm-mini-player");
    if (mini && mini.parentNode) mini.parentNode.removeChild(mini);
    ui = {};
    mountPlayer();
  }
  function setPage(key) {
    if (!key || !SCORES[key]) key = "home";
    if (key === pageKey) return false;
    var wasPlaying = playing;
    playing = false;
    teardownAudio();
    pageKey = key;
    SCORE = SCORES[key];
    EN = /^en-/.test(key);
    elapsed = 0;
    stepIndex = 0;
    refreshPlayerLabels();
    if (wasPlaying) startMusic();
    else updateUI();
    notifyState();
    return true;
  }
  function snapshot() {
    return {
      key: pageKey,
      title: SCORE.title,
      duration: SCORE.duration,
      elapsed: elapsed,
      playing: playing,
      volume: volume,
      ctxState: ac ? ac.state : "none",
      rootMidi: SCORE.rootMidi,
      bpm: SCORE.bpm,
      voice: SCORE.voice,
      level: audioLevel()
    };
  }

  function audioLevel() {
    if (!analyser) return 0;
    var data = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(data);
    var sum = 0;
    for (var i = 0; i < data.length; i++) sum += data[i] * data[i];
    return Math.sqrt(sum / data.length);
  }

  // Resume the saved "sound on" choice after a full page load, on the first gesture
  // (browsers block audio before the visitor interacts with the page).
  function resumeSaved() {
    if (!savedChoiceOn()) return;
    if (!playing) startMusic();
    else if (ac && ac.state !== "running") ac.resume().then(notifyState).catch(function () {});
  }
  function armResume() {
    if (!savedChoiceOn()) return;
    var events = ["pointerdown", "pointerup", "click", "keydown", "touchend"];
    var cancelled = false;
    function cleanup() {
      events.forEach(function (ev) { window.removeEventListener(ev, onGesture, true); });
    }
    function onGesture(e) {
      if (cancelled || !savedChoiceOn()) { cleanup(); return; }
      var t = e.target;
      var onControl = t && t.closest && t.closest(".jc-music, [data-jdm-play], [data-jdm-mini-play], #sound, #soundCue, #soundToggle, [data-jdm-seek], [data-jdm-vol], [data-jdm-track-selector]");
      if (onControl) return;
      resumeSaved();
      if (ac && ac.state === "running") cleanup();
    }
    events.forEach(function (ev) { window.addEventListener(ev, onGesture, true); });
    window.__jardimMusicCancelResume = function () { cancelled = true; cleanup(); };

    // Continue automatically after a full-page navigation when the browser permits it.
    var ctx = ensureAudio();
    if (ctx) {
      try {
        ctx.resume().then(function () {
          if (!cancelled && ctx.state === "running" && savedChoiceOn() && !playing) {
            startMusic();
            cleanup();
          }
        }).catch(function () {});
      } catch (e) {}
    }
  }

  /* ---------- Embedded chapter inside the persistent shell: proxy to the outer engine ---------- */
  function bootProxy() {
    var host = null;
    try { host = window.top; if (!host || !host.document) host = null; } catch (e) { host = null; }
    var pui = {};
    var pScrub = false;
    function api() {
      try { return host && host.JardimMusica && host.JardimMusica.snapshot ? host.JardimMusica : null; } catch (e) { return null; }
    }
    function myKey() {
      var pg = window.JardimPage || { key: "home" };
      return pg.key || "home";
    }
    function shownHere() {
      try {
        var fr = host.document.getElementById("jardim-shell-frame");
        if (!fr || fr.contentWindow !== window) return false;
        return host.document.documentElement.classList.contains("jardim-frame-on");
      } catch (e) { return false; }
    }
    function claim() {
      // The outer shell follows the displayed page. Do not override a manual track choice.
      var a = api();
      if (!a || !shownHere()) return;
      if (a.headerSelector) {
        try { host.postMessage({ jardimMusic: "page", key: myKey() }, location.origin); } catch (e) {}
        return;
      }
      if (a.key !== myKey()) a.setPage(myKey());
    }
    function snap() {
      var a = api();
      if (!a || !shownHere()) return null;
      var sn = a.snapshot();
      return a.headerSelector || sn.key === myKey() ? sn : null;
    }
    function currentScore() {
      var sn = snap();
      return sn && SCORES[sn.key] ? SCORES[sn.key] : (SCORES[myKey()] || SCORES.home);
    }
    var mountedScore = null;
    function pUpdate() {
      var sn = snap();
      var on = !!(sn && sn.playing);
      var sc = currentScore();
      if (mountedScore && mountedScore !== sc) {
        var oldSlot = document.querySelector("[data-jdm-music-slot]");
        if (oldSlot) { oldSlot.dataset.mounted = ""; pMount(); }
        return;
      }
      var dur = sc.duration;
      var el = sn ? sn.elapsed : 0;
      var durStr = fmtTime(dur);
      if (pui.playBtn) {
        pui.playBtn.classList.toggle("is-playing", on);
        pui.playBtn.setAttribute("aria-pressed", on ? "true" : "false");
        pui.playBtn.innerHTML = (on ? PAUSE_SVG : PLAY_SVG) + "<span>" + (on
          ? (EN ? "Pause soundtrack" : "Pausar trilha")
          : (EN ? ("Listen to this page's score (" + durStr + ")") : ("Ouvir trilha desta página (" + durStr + ")"))) + "</span>";
      }
      if (pui.curTime) pui.curTime.textContent = fmtTime(el);
      if (pui.durTime) pui.durTime.textContent = durStr;
      if (pui.seek && !pScrub) {
        pui.seek.value = String(Math.floor(el));
        pui.seek.style.setProperty("--jdm-pct", (Math.max(0, Math.min(100, (el / dur) * 100))).toFixed(2) + "%");
      }
      if (pui.mvName) {
        var idx = Math.min(sc.movements.length - 1, Math.max(0, Math.floor(el / (dur / sc.movements.length))));
        pui.mvName.textContent = sc.movements[idx].name;
        if (pui.mvCount) pui.mvCount.textContent = (idx + 1) + "/" + sc.movements.length;
      }
    }
    function pMount() {
      var slot = document.querySelector("[data-jdm-music-slot]");
      if (!slot || slot.dataset.mounted === "1") return;
      slot.dataset.mounted = "1";
      var sc = currentScore();
      mountedScore = sc;
      var durStr = fmtTime(sc.duration);
      slot.innerHTML =
        '<div class="jdm-player" data-jdm-player>' +
          '<div class="jdm-player-row">' +
            '<button type="button" class="jdm-play-btn" data-jdm-play aria-pressed="false">' +
              PLAY_SVG + '<span>' + (EN ? ("Listen to this page's score (" + durStr + ")") : ("Ouvir trilha desta página (" + durStr + ")")) + '</span>' +
            '</button>' +
            '<div class="jdm-track-info">' +
              '<div class="jdm-track-title">' + sc.title + '</div>' +
              '<div class="jdm-track-sub">' + sc.mood + '</div>' +
            '</div>' +
            '<label class="jdm-vol-wrap" title="Volume">' +
              '<span>Vol</span>' +
              '<input type="range" min="0" max="1" step="0.05" value="' + volume + '" data-jdm-vol aria-label="Volume">' +
            '</label>' +
          '</div>' +
          '<div class="jdm-progress-row">' +
            '<span data-jdm-cur>00:00</span>' +
            '<input type="range" class="jdm-seek-range" data-jdm-seek min="0" max="' + sc.duration + '" step="1" value="0" aria-label="' + (EN ? "Soundtrack time selector" : "Seletor de tempo da trilha") + '">' +
            '<span data-jdm-dur>' + durStr + '</span>' +
          '</div>' +
          '<div class="jdm-movement-pill">' +
            '<span data-jdm-mv>' + sc.movements[0].name + '</span>' +
            '<span data-jdm-mv-count>1/' + sc.movements.length + '</span>' +
          '</div>' +
        '</div>';
      pui.playBtn = slot.querySelector("[data-jdm-play]");
      pui.curTime = slot.querySelector("[data-jdm-cur]");
      pui.durTime = slot.querySelector("[data-jdm-dur]");
      pui.seek = slot.querySelector("[data-jdm-seek]");
      pui.mvName = slot.querySelector("[data-jdm-mv]");
      pui.mvCount = slot.querySelector("[data-jdm-mv-count]");
      pui.vol = slot.querySelector("[data-jdm-vol]");
      pui.playBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        claim();
        var a = api();
        if (a) a.toggle();
        setTimeout(pUpdate, 30);
      });
      pui.vol.addEventListener("input", function () {
        var a = api();
        if (a) a.setVolume(parseFloat(pui.vol.value));
      });
      pui.seek.addEventListener("pointerdown", function () { pScrub = true; });
      pui.seek.addEventListener("input", function () {
        pScrub = true;
        var v = parseFloat(pui.seek.value) || 0;
        pui.seek.style.setProperty("--jdm-pct", ((v / sc.duration) * 100).toFixed(2) + "%");
        if (pui.curTime) pui.curTime.textContent = fmtTime(v);
      });
      pui.seek.addEventListener("change", function () {
        pScrub = false;
        claim();
        var a = api();
        if (a && shownHere()) a.seekToSec(parseFloat(pui.seek.value) || 0, true);
        setTimeout(pUpdate, 30);
      });
      window.addEventListener("pointerup", function () { pScrub = false; });
      pUpdate();
    }
    window.JardimMusica = {
      proxy: true,
      get score() { return currentScore(); },
      get key() { var sn = snap(); return sn ? sn.key : myKey(); },
      play: function () { var a = api(); if (a && shownHere() && !a.isPlaying()) a.toggle(); },
      pause: function () { var a = api(); if (a && a.isPlaying() && shownHere()) a.toggle(); },
      toggle: function () { var a = api(); if (a && shownHere()) a.toggle(); setTimeout(pUpdate, 30); },
      isPlaying: function () { var sn = snap(); return !!(sn && sn.playing); },
      setVolume: function (v) { var a = api(); if (a) a.setVolume(v); },
      seekTo: function (pct) { var a = api(); if (a && shownHere()) a.seekTo(pct); },
      seekToSec: function (sec, commit) { var a = api(); if (a && shownHere()) a.seekToSec(sec, commit); },
      snapshot: function () {
        var sn = snap();
        var sc = SCORES[myKey()] || SCORES.home;
        return sn || { key: myKey(), title: sc.title, duration: sc.duration, playing: false, elapsed: 0, ctxState: "proxy" };
      }
    };
    function start() {
      claim();
      pMount();
      setInterval(function () { pMount(); pUpdate(); }, 400);
    }
    window.addEventListener("load", claim);
    window.addEventListener("pageshow", claim);
    ["pointerdown", "click", "keydown", "touchend"].forEach(function (ev) {
      window.addEventListener(ev, function (e) {
        var a = api();
        if (!a || !a.resumeSaved || !shownHere() || !savedChoiceOn()) return;
        var t = e.target;
        if (t && t.closest && t.closest(".jc-music, [data-jdm-play], [data-jdm-mini-play], #sound, #soundCue, #soundToggle, [data-jdm-seek], [data-jdm-vol]")) return;
        var sn = a.snapshot();
        if (!sn.playing || sn.ctxState !== "running") a.resumeSaved();
      }, true);
    });
    window.addEventListener("jardim:banner-ready", function () { claim(); pMount(); });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }

  if (EMBEDDED) {
    bootProxy();
    return;
  }

  /* ---------- Visible track selector in the outer header ---------- */
  function mountTrackSelector() {
    var uiEnglish = /^en-/.test(initialUrlKey || page.key || "");
    var style = document.createElement("style");
    style.id = "jdm-track-selector-style";
    style.textContent = [
      "html body .jdm-track-select-wrap{display:inline-flex!important;align-items:center;gap:5px;flex:0 1 auto;min-width:0;max-width:100%;box-sizing:border-box;padding:2px 5px 2px 9px;border:1px solid #b99a5c;border-radius:999px;background:#fffaf0!important;color:#211d16!important;font:600 12px/1.2 system-ui,sans-serif;opacity:1!important;visibility:visible;pointer-events:auto;position:relative;z-index:3}",
      "html body .jdm-track-select-label{white-space:nowrap;color:inherit!important}",
      "html body .jdm-track-select-wrap select{appearance:auto;-webkit-appearance:auto;box-sizing:border-box;width:260px;min-width:0;max-width:100%;height:27px;margin:0;padding:1px 3px;border:0;border-radius:12px;background:#fffaf0!important;color:#211d16!important;font:600 12px/1.2 system-ui,sans-serif;text-overflow:ellipsis;cursor:pointer;opacity:1!important}",
      "html body .jdm-track-select-wrap select:focus-visible{outline:2px solid #8b5b10;outline-offset:1px}",
      "html body .jdm-track-select-wrap option{background:#fffaf0;color:#211d16}",
      "html[data-sky=noite] body .jdm-track-select-wrap,html[data-sky=tarde] body .jdm-track-select-wrap,html[data-sky=noite] body .jdm-track-select-wrap select,html[data-sky=tarde] body .jdm-track-select-wrap select{background:#172131!important;color:#fff8e8!important}",
      "html[data-sky=noite] body .jdm-track-select-wrap option,html[data-sky=tarde] body .jdm-track-select-wrap option{background:#172131;color:#fff8e8}",
      "@media(max-width:1320px){html body .jdm-track-select-wrap select{width:210px}html body .jdm-track-select-label{display:none}}",
      "@media(max-width:1180px){html:root.jdm-has-track-row{--meadow-h:126px!important}html body header.jardim-canon.jdm-track-header{grid-template-rows:var(--jc-row1) var(--jc-row2) 32px!important;grid-template-areas:\"left right\" \"dna dna\" \"music music\"!important}html body header.jardim-canon> .jdm-track-select-wrap{grid-area:music;justify-self:center;align-self:center;width:min(96%,560px);height:28px;padding:1px 5px 1px 9px}html body header.jardim-canon>.jdm-track-select-wrap .jdm-track-select-label{display:inline}html body header.jardim-canon>.jdm-track-select-wrap select{width:100%;flex:1 1 auto;height:24px}}",
      "@media(max-width:640px){html:root.jdm-has-track-row{--meadow-h:118px!important}}",
      "html body .hud .jdm-track-select-wrap{height:34px}",
      "@media(max-width:700px){html body .hud .jdm-track-select-wrap{position:absolute;top:40px;left:0;height:30px;max-width:calc(100vw - 20px)}}",
      "html body .jdm-track-select-wrap.jdm-track-floating{position:fixed;top:max(10px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));z-index:100;max-width:calc(100vw - 20px)}",
    ].join("\n");
    document.head.appendChild(style);

    var wrap = document.createElement("label");
    wrap.className = "jdm-track-select-wrap";
    wrap.setAttribute("data-jdm-track-selector", "");
    var label = document.createElement("span");
    label.className = "jdm-track-select-label";
    label.textContent = uiEnglish ? "♪ Music" : "♪ Música";
    var select = document.createElement("select");
    select.id = "jdm-track-select";
    select.setAttribute("aria-label", uiEnglish ? "Choose soundtrack" : "Escolher trilha sonora");
    Object.keys(TRACK_INFO).forEach(function (k) {
      if (!SCORES[k]) return;
      var opt = document.createElement("option");
      opt.value = k;
      opt.textContent = TRACK_INFO[k][uiEnglish ? 2 : 1] + " — " + SCORES[k].title;
      select.appendChild(opt);
    });
    wrap.appendChild(label);
    wrap.appendChild(select);

    select.addEventListener("change", function (e) {
      e.stopPropagation();
      var k = select.value;
      if (!SCORES[k]) return;
      if (window.__jardimMusicCancelResume) window.__jardimMusicCancelResume();
      setPage(k);
      rememberChoice(true);
      if (!playing) startMusic();
      else if (ac && ac.state !== "running") ac.resume().catch(function () {});
      notifyState();
      render();
    });
    ["click", "pointerdown", "keydown"].forEach(function (ev) {
      wrap.addEventListener(ev, function (e) { e.stopPropagation(); });
    });

    function render() {
      var right = document.querySelector("header.jardim-canon > .jc-right");
      var left = document.querySelector("header.jardim-canon > .jc-left");
      var music = right && right.querySelector(".jc-music");
      if (right && music) {
        var compact = window.matchMedia && window.matchMedia("(max-width:1180px)").matches;
        var h = right.parentElement;
        if (compact && h) {
          if (wrap.parentNode !== h) h.appendChild(wrap);
          h.classList.add("jdm-track-header");
          document.documentElement.classList.add("jdm-has-track-row");
        } else {
          h.classList.remove("jdm-track-header");
          document.documentElement.classList.remove("jdm-has-track-row");
          if (wrap.previousElementSibling !== music || wrap.parentNode !== right) music.insertAdjacentElement("afterend", wrap);
        }
      } else {
        var hud = document.querySelector(".hud-tl");
        if (hud) {
          var hudVisible = getComputedStyle(hud).display !== "none" && getComputedStyle(hud).visibility !== "hidden";
          var parent = hudVisible ? hud : document.body;
          wrap.classList.toggle("jdm-track-floating", !hudVisible);
          if (wrap.parentNode !== parent) parent.appendChild(wrap);
        }
      }
      if (select.value !== pageKey) select.value = pageKey;
      wrap.title = SCORES[pageKey].title;
      wrap.setAttribute("data-track", pageKey);
    }
    uiListeners.push(render);
    window.addEventListener("resize", render);
    render();
    setInterval(render, 500);
  }

  window.addEventListener("jardim:banner-ready", mountPlayer);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { mountPlayer(); mountTrackSelector(); });
  } else {
    mountPlayer();
    mountTrackSelector();
  }
  armResume();
})();
