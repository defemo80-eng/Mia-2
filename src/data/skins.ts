import { SkinDefinition } from '../types/game';

export const ORIGINAL_BLOCK_PALETTES = [
  {
    name: 'Zafiro',
    bg: 'linear-gradient(145deg, #4b8dff 0%, #245bdb 100%)',
    top: '#98c4ff',
    bottom: '#183ea3',
    inner: '#336ef2',
    particle: '#6ea8ff',
  },
  {
    name: 'Esmeralda',
    bg: 'linear-gradient(145deg, #49d964 0%, #1d9a39 100%)',
    top: '#9ef2ab',
    bottom: '#126924',
    inner: '#2ec04b',
    particle: '#5ee678',
  },
  {
    name: 'Ámbar',
    bg: 'linear-gradient(145deg, #ffe03b 0%, #e09f09 100%)',
    top: '#fff29c',
    bottom: '#9c6800',
    inner: '#f7c116',
    particle: '#ffe659',
  },
  {
    name: 'Naranja',
    bg: 'linear-gradient(145deg, #ff9933 0%, #d95d0b 100%)',
    top: '#ffc98a',
    bottom: '#963b00',
    inner: '#f57c18',
    particle: '#ffab52',
  },
  {
    name: 'Rubí',
    bg: 'linear-gradient(145deg, #ff4b66 0%, #c91839 100%)',
    top: '#ffa1b1',
    bottom: '#8a0c23',
    inner: '#f0294a',
    particle: '#ff6e85',
  },
  {
    name: 'Amatista',
    bg: 'linear-gradient(145deg, #b866ff 0%, #7c24d6 100%)',
    top: '#deb5ff',
    bottom: '#4f1296',
    inner: '#9a3ef0',
    particle: '#c985ff',
  },
  {
    name: 'Cian',
    bg: 'linear-gradient(145deg, #3de0ff 0%, #0998c9 100%)',
    top: '#a8f2ff',
    bottom: '#066185',
    inner: '#18bce8',
    particle: '#6be8ff',
  },
];

interface CompactSkinSpec {
  id: number;
  name: string;
  desc: string;
  cat: SkinDefinition['category'];
  bg: string;
  accent: string;
  light: string;
  dark: string;
  particles: string[];
  themeIdx: number;
  animated?: SkinDefinition['animated'];
}

const SKIN_SPECS: CompactSkinSpec[] = [
  { id: 1, name: 'TikTok', desc: 'Nota musical cian y coral sobre fondo oscuro neón.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #18181b 0%, #09090b 100%)', accent: '#25F4EE', light: '#67e8f9', dark: '#be123c', particles: ['#25F4EE', '#FE2C55', '#ffffff'], themeIdx: 4 },
  { id: 2, name: 'WhatsApp', desc: 'Burbuja verde clásica de mensajería instantánea.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #25D366 0%, #128C7E 100%)', accent: '#25D366', light: '#86efac', dark: '#075E54', particles: ['#25D366', '#ffffff', '#86efac'], themeIdx: 3 },
  { id: 3, name: 'YouTube', desc: 'Rojo vibrante con botón de reproducción blanco.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ff2b2b 0%, #cc0000 100%)', accent: '#FF0000', light: '#fca5a5', dark: '#7f1d1d', particles: ['#FF0000', '#ffffff', '#fca5a5'], themeIdx: 2 },
  { id: 4, name: 'Nequi', desc: 'Índigo y fucsia neón de billetera digital.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #2b0060 0%, #170036 100%)', accent: '#ff007a', light: '#f472b6', dark: '#090018', particles: ['#ff007a', '#a855f7', '#ffffff'], themeIdx: 8 },
  { id: 5, name: 'Free Fire', desc: 'Acción battle royale con emblema táctico.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #38bdf8 0%, #0f172a 100%)', accent: '#f97316', light: '#bae6fd', dark: '#020617', particles: ['#38bdf8', '#f97316', '#ffffff'], themeIdx: 7 },
  { id: 6, name: 'ChatGPT', desc: 'Nudo hexagonal limpio de inteligencia artificial.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #f8fafc 0%, #e2e8f0 100%)', accent: '#10a37f', light: '#ffffff', dark: '#64748b', particles: ['#10a37f', '#18181b', '#ffffff'], themeIdx: 3 },
  { id: 7, name: 'Google Maps', desc: 'Pin multicolor sobre mapa de rutas.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ecfdf5 0%, #bae6fd 100%)', accent: '#EA4335', light: '#ffffff', dark: '#0284c7', particles: ['#EA4335', '#34A853', '#4285F4', '#FBBC05'], themeIdx: 3 },
  { id: 8, name: 'Instagram', desc: 'Degradado icónico coral, rosa y violeta.', cat: 'Redes y Pop', bg: 'linear-gradient(135deg, #feda75 0%, #fa7e1e 28%, #d62976 62%, #962fbf 84%, #4f5bd5 100%)', accent: '#ffffff', light: '#fde68a', dark: '#831843', particles: ['#feda75', '#d62976', '#962fbf', '#ffffff'], themeIdx: 1 },
  { id: 9, name: 'DaviPlata', desc: 'Rojo intenso oficial con su casita blanca moderna.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #EE1C25 0%, #C80F18 100%)', accent: '#ffffff', light: '#fca5a5', dark: '#7f1d1d', particles: ['#EE1C25', '#ffffff', '#fca5a5'], themeIdx: 2 },
  { id: 10, name: 'Call of Duty: Mobile', desc: 'Emblema táctico dorado de acción intensa.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #facc15 0%, #1e293b 100%)', accent: '#facc15', light: '#fef08a', dark: '#0f172a', particles: ['#facc15', '#ffffff', '#64748b'], themeIdx: 9 },
  { id: 11, name: 'Gemini', desc: 'Estrella luminosa azul, violeta y coral oficial de Gemini.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #ffffff 0%, #e0e7ff 100%)', accent: '#4B83F2', light: '#ffffff', dark: '#4338ca', particles: ['#1BA1E3', '#9B72CB', '#D96570'], themeIdx: 7 },
  { id: 12, name: 'Facebook', desc: 'Azul clásico con la letra f blanca.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #3b82f6 0%, #1877F2 100%)', accent: '#1877F2', light: '#93c5fd', dark: '#1e3a8a', particles: ['#1877F2', '#ffffff', '#93c5fd'], themeIdx: 0 },
  { id: 13, name: 'Telegram', desc: 'Azul cielo con avión de papel veloz.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #38bdf8 0%, #0088cc 100%)', accent: '#ffffff', light: '#bae6fd', dark: '#075985', particles: ['#38bdf8', '#ffffff', '#7dd3fc'], themeIdx: 7 },
  { id: 14, name: 'Roblox', desc: 'Cuadro inclinado metálico de universo creativo.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #334155 0%, #0f172a 100%)', accent: '#e2e8f0', light: '#94a3b8', dark: '#020617', particles: ['#e2e8f0', '#64748b', '#ffffff'], themeIdx: 6 },
  { id: 15, name: 'CapCut', desc: 'Estudio oscuro de edición de video.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #18181b 0%, #09090b 100%)', accent: '#ffffff', light: '#a1a1aa', dark: '#000000', particles: ['#ffffff', '#22d3ee', '#a855f7'], themeIdx: 4 },
  { id: 16, name: 'Gmail', desc: 'Sobre blanco brillante con M multicolor.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #e2e8f0 100%)', accent: '#EA4335', light: '#ffffff', dark: '#94a3b8', particles: ['#EA4335', '#4285F4', '#FBBC05', '#34A853'], themeIdx: 7 },
  { id: 17, name: 'Minecraft', desc: 'Cubo clásico de césped y tierra pixelada.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #4ade80 0%, #78350f 100%)', accent: '#4ade80', light: '#86efac', dark: '#451a03', particles: ['#4ade80', '#92400e', '#fde047'], themeIdx: 3 },
  { id: 18, name: 'Lulo Bank', desc: 'Verde menta eléctrico sobre fondo oscuro.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #1e293b 0%, #090d16 100%)', accent: '#34d399', light: '#6ee7b7', dark: '#020617', particles: ['#34d399', '#22d3ee', '#ffffff'], themeIdx: 4 },
  { id: 19, name: 'Discord', desc: 'Azul violeta gamer con Clyde blanco.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #7289da 0%, #5865F2 100%)', accent: '#ffffff', light: '#c7d2fe', dark: '#312e81', particles: ['#5865F2', '#ffffff', '#a5b4fc'], themeIdx: 0 },
  { id: 20, name: 'Canva', desc: 'Degradado cian y violeta de diseño creativo.', cat: 'Redes y Pop', bg: 'linear-gradient(135deg, #00c4cc 0%, #5a32ea 100%)', accent: '#ffffff', light: '#a5f3fc', dark: '#3b0764', particles: ['#00c4cc', '#7d2ae8', '#ffffff'], themeIdx: 8 },
  { id: 21, name: 'Chrome', desc: 'Anillo tricolor de navegador web.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #e2e8f0 100%)', accent: '#4285F4', light: '#ffffff', dark: '#94a3b8', particles: ['#EA4335', '#FBBC05', '#34A853', '#4285F4'], themeIdx: 0 },
  { id: 22, name: 'EA Sports FC Mobile', desc: 'Cancha de fútbol con estrella del balompié.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #18181b 0%, #14532d 100%)', accent: '#4ade80', light: '#bbf7d0', dark: '#052e16', particles: ['#4ade80', '#ffffff', '#fde047'], themeIdx: 3 },
  { id: 23, name: 'Dola', desc: 'Asistente inteligente en tonos violeta y cian.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #6366f1 0%, #312e81 100%)', accent: '#38bdf8', light: '#a5b4fc', dark: '#1e1b4b', particles: ['#38bdf8', '#a855f7', '#ffffff'], themeIdx: 8 },
  { id: 24, name: 'Snapchat', desc: 'Amarillo neón con fantasma clásico.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #fffc00 0%, #f59e0b 100%)', accent: '#ffffff', light: '#fef9c3', dark: '#a16207', particles: ['#fffc00', '#ffffff', '#18181b'], themeIdx: 5 },
  { id: 25, name: 'BBVA', desc: 'Azul institucional elegante y limpio.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #004481 0%, #072146 100%)', accent: '#2dcccd', light: '#7dd3fc', dark: '#020617', particles: ['#004481', '#2dcccd', '#ffffff'], themeIdx: 0 },
  { id: 26, name: 'PUBG Mobile', desc: 'Estilo táctico de supervivencia con casco.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #f59e0b 0%, #1e293b 100%)', accent: '#fbbf24', light: '#fde68a', dark: '#0f172a', particles: ['#fbbf24', '#ffffff', '#94a3b8'], themeIdx: 9 },
  { id: 27, name: 'LuzIA', desc: 'Asistente amigable con fondo lila suave.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #e9d5ff 0%, #a855f7 100%)', accent: '#ffffff', light: '#f3e8ff', dark: '#581c87', particles: ['#c084fc', '#f472b6', '#ffffff'], themeIdx: 8 },
  { id: 28, name: 'Google Drive', desc: 'Triángulo tricolor de archivos en la nube.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #f8fafc 0%, #dbeafe 100%)', accent: '#1fa463', light: '#ffffff', dark: '#64748b', particles: ['#1fa463', '#ffd04b', '#3777e3', '#ea4335'], themeIdx: 7 },
  { id: 29, name: 'Nu (Nubank)', desc: 'Morado moderno con curvas Nu.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #a855f7 0%, #820ad1 100%)', accent: '#ffffff', light: '#e9d5ff', dark: '#4c1d95', particles: ['#820ad1', '#e879f9', '#ffffff'], themeIdx: 8 },
  { id: 30, name: 'YouTube Music', desc: 'Disco rojo brillante con aro blanco de reproducción.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #18181b 0%, #09090b 100%)', accent: '#FF0000', light: '#fca5a5', dark: '#000000', particles: ['#FF0000', '#ffffff', '#ef4444'], themeIdx: 2 },
  { id: 31, name: 'Dream League Soccer', desc: 'Fútbol dinámico en el estadio con balón dorado.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #0ea5e9 0%, #1e3a8a 100%)', accent: '#38bdf8', light: '#bae6fd', dark: '#0f172a', particles: ['#38bdf8', '#fde047', '#ffffff'], themeIdx: 0 },
  { id: 32, name: 'Google Meet', desc: 'Cámara de videollamada multicolor.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #f0fdf4 0%, #dbeafe 100%)', accent: '#00ac47', light: '#ffffff', dark: '#64748b', particles: ['#00ac47', '#ffba00', '#2684fc'], themeIdx: 3 },
  { id: 33, name: 'Claude', desc: 'Estrella coral cálida de asistente IA.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #e07a5f 0%, #c85a3a 100%)', accent: '#ffffff', light: '#fed7aa', dark: '#7c2d12', particles: ['#e07a5f', '#ffffff', '#fdba74'], themeIdx: 9 },
  { id: 34, name: 'Spotify', desc: 'Verde clásico con ondas musicales.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #1ED760 0%, #15803d 100%)', accent: '#1DB954', light: '#86efac', dark: '#052e16', particles: ['#1ED760', '#09090b', '#86efac'], themeIdx: 3 },
  { id: 35, name: 'PayPal', desc: 'Azul real con doble P entrelazada.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #0070ba 0%, #003087 100%)', accent: '#38bdf8', light: '#93c5fd', dark: '#0f172a', particles: ['#0070ba', '#38bdf8', '#ffffff'], themeIdx: 0 },
  { id: 36, name: 'Fortnite', desc: 'Azul cielo épico con la gran F brillante.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #38bdf8 0%, #1d4ed8 100%)', accent: '#ffffff', light: '#bae6fd', dark: '#1e3a8a', particles: ['#38bdf8', '#a855f7', '#ffffff'], themeIdx: 7 },
  { id: 37, name: 'Google Fotos', desc: 'Rehilete de cuatro pétalos de colores.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #e2e8f0 100%)', accent: '#4285F4', light: '#ffffff', dark: '#94a3b8', particles: ['#EA4335', '#FBBC05', '#34A853', '#4285F4'], themeIdx: 0 },
  { id: 38, name: 'Messenger', desc: 'Burbuja azul y magenta con rayo blanco.', cat: 'Redes y Pop', bg: 'linear-gradient(135deg, #0099ff 0%, #a033ff 52%, #ff5280 100%)', accent: '#ffffff', light: '#bae6fd', dark: '#6b21a8', particles: ['#0099ff', '#ff5280', '#ffffff'], themeIdx: 8 },
  { id: 39, name: 'eFootball', desc: 'Azul eléctrico y neón de fútbol competitivo.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #1d4ed8 0%, #09094a 100%)', accent: '#fde047', light: '#93c5fd', dark: '#020617', particles: ['#fde047', '#38bdf8', '#ffffff'], themeIdx: 4 },
  { id: 40, name: 'Meta AI', desc: 'Anillo infinito azul luminoso.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #dbeafe 100%)', accent: '#0081fb', light: '#ffffff', dark: '#1d4ed8', particles: ['#0081fb', '#38bdf8', '#ffffff'], themeIdx: 7 },
  { id: 41, name: 'Netflix', desc: 'Negro cine con la gran N roja.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #18181b 0%, #050507 100%)', accent: '#E50914', light: '#fca5a5', dark: '#000000', particles: ['#E50914', '#b91c1c', '#ffffff'], themeIdx: 2 },
  { id: 42, name: 'Binance', desc: 'Negro y oro diamante cripto.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #27272a 0%, #0b0e11 100%)', accent: '#f3ba2f', light: '#fde047', dark: '#000000', particles: ['#f3ba2f', '#fef08a', '#ffffff'], themeIdx: 5 },
  { id: 43, name: 'Among Us', desc: 'Tripulante rojo icónico sobre fondo amarillo.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #facc15 0%, #eab308 100%)', accent: '#ef4444', light: '#fef08a', dark: '#a16207', particles: ['#ef4444', '#facc15', '#38bdf8'], themeIdx: 5 },
  { id: 44, name: 'Teléfono de Google', desc: 'Auricular azul nítido sobre blanco.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #dbeafe 100%)', accent: '#1a73e8', light: '#ffffff', dark: '#64748b', particles: ['#1a73e8', '#60a5fa', '#ffffff'], themeIdx: 0 },
  { id: 45, name: 'ElevenLabs', desc: 'Estudio minimalista de voz sintética.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #e5e7eb 100%)', accent: '#18181b', light: '#ffffff', dark: '#9ca3af', particles: ['#18181b', '#64748b', '#ffffff'], themeIdx: 6 },
  { id: 46, name: 'Kwai', desc: 'Cámara naranja divertida de videos cortos.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ff6b2b 0%, #ea580c 100%)', accent: '#ffffff', light: '#fed7aa', dark: '#9a3412', particles: ['#ff6b2b', '#ffffff', '#fde047'], themeIdx: 9 },
  { id: 47, name: 'Ludo Club', desc: 'Tablero clásico multicolor de dados.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #ef4444 0%, #2563eb 100%)', accent: '#facc15', light: '#fde047', dark: '#1e3a8a', particles: ['#ef4444', '#22c55e', '#facc15', '#3b82f6'], themeIdx: 0 },
  { id: 48, name: 'Google Traductor', desc: 'Tarjetas azul y blanca de idiomas.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #60a5fa 0%, #2563eb 100%)', accent: '#ffffff', light: '#bfdbfe', dark: '#1e3a8a', particles: ['#4285F4', '#ffffff', '#93c5fd'], themeIdx: 0 },
  { id: 49, name: 'Suno', desc: 'Onda musical moderna en blanco y negro.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #27272a 0%, #09090b 100%)', accent: '#ffffff', light: '#d4d4d8', dark: '#000000', particles: ['#ffffff', '#a1a1aa', '#38bdf8'], themeIdx: 6 },
  { id: 50, name: 'X (Twitter)', desc: 'Negro elegante con el emblema X.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #18181b 0%, #000000 100%)', accent: '#ffffff', light: '#71717a', dark: '#000000', particles: ['#ffffff', '#a1a1aa', '#38bdf8'], themeIdx: 6 },
  { id: 51, name: 'Clash Royale', desc: 'Duelo real azul y rojo de coronas.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #3b82f6 0%, #ef4444 100%)', accent: '#facc15', light: '#93c5fd', dark: '#7f1d1d', particles: ['#3b82f6', '#ef4444', '#facc15'], themeIdx: 0, animated: 'cosmic' },
  { id: 52, name: 'Google AI Studio', desc: 'Estudio azul con cámara creativa.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #60a5fa 0%, #2563eb 100%)', accent: '#ffffff', light: '#bae6fd', dark: '#1e3a8a', particles: ['#60a5fa', '#ffffff', '#38bdf8'], themeIdx: 7 },
  { id: 53, name: 'Brawl Stars', desc: 'Calavera dorada de batalla arcade.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #facc15 0%, #d97706 100%)', accent: '#18181b', light: '#fef08a', dark: '#78350f', particles: ['#facc15', '#ef4444', '#ffffff'], themeIdx: 5 },
  { id: 54, name: 'Mensajes de Google', desc: 'Burbuja azul limpia de SMS.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #dbeafe 100%)', accent: '#1a73e8', light: '#ffffff', dark: '#64748b', particles: ['#1a73e8', '#60a5fa', '#ffffff'], themeIdx: 0 },
  { id: 55, name: 'Pinterest', desc: 'Rojo carmesí con pin blanco P.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #e60023 0%, #990017 100%)', accent: '#ffffff', light: '#fda4af', dark: '#4c0519', particles: ['#e60023', '#ffffff', '#fecdd3'], themeIdx: 2 },
  { id: 56, name: 'Stumble Guys', desc: 'Carrera alegre de obstáculos multicolor.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #38bdf8 0%, #0284c7 100%)', accent: '#f97316', light: '#bae6fd', dark: '#0c4a6e', particles: ['#38bdf8', '#f97316', '#fde047'], themeIdx: 7 },
  { id: 57, name: 'Twitch', desc: 'Morado neón streamer en vivo.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #a855f7 0%, #6441a5 100%)', accent: '#ffffff', light: '#e9d5ff', dark: '#3b0764', particles: ['#9146FF', '#ffffff', '#c084fc'], themeIdx: 8 },
  { id: 58, name: 'Subway Surfers', desc: 'Aventura urbana sobre rieles con spray.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #38bdf8 0%, #ef4444 100%)', accent: '#facc15', light: '#bae6fd', dark: '#7f1d1d', particles: ['#38bdf8', '#ef4444', '#facc15'], themeIdx: 7 },
  { id: 59, name: 'DeepSeek', desc: 'Ballena azul brillante de IA.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #dbeafe 100%)', accent: '#3b82f6', light: '#ffffff', dark: '#1e3a8a', particles: ['#3b82f6', '#60a5fa', '#ffffff'], themeIdx: 0 },
  { id: 60, name: 'Uber', desc: 'Negro elegante de movilidad urbana.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #27272a 0%, #09090b 100%)', accent: '#ffffff', light: '#71717a', dark: '#000000', particles: ['#ffffff', '#22d3ee', '#71717a'], themeIdx: 6 },
  { id: 61, name: 'Clash of Clans', desc: 'Bárbaro clásico de aldea épica.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #fbbf24 0%, #b45309 100%)', accent: '#fde047', light: '#fef08a', dark: '#78350f', particles: ['#fbbf24', '#ef4444', '#ffffff'], themeIdx: 5 },
  { id: 62, name: 'Microsoft Teams', desc: 'Violeta corporativo con insignia T.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #7b83eb 0%, #464eb8 100%)', accent: '#ffffff', light: '#c7d2fe', dark: '#312e81', particles: ['#7b83eb', '#5059c9', '#ffffff'], themeIdx: 8 },
  { id: 63, name: 'Character.ai', desc: 'Estilo minimalista c.ai oscuro.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #18181b 0%, #000000 100%)', accent: '#ffffff', light: '#71717a', dark: '#000000', particles: ['#ffffff', '#94a3b8'], themeIdx: 6 },
  { id: 64, name: 'Waze', desc: 'Celeste de ruta con fantasmita feliz.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #33ccff 0%, #0ea5e9 100%)', accent: '#ffffff', light: '#bae6fd', dark: '#0369a1', particles: ['#33ccff', '#ffffff', '#facc15'], themeIdx: 7 },
  { id: 65, name: 'Mobile Legends', desc: 'Arena heroica MLBB en azul y oro.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #2563eb 0%, #0f172a 100%)', accent: '#facc15', light: '#93c5fd', dark: '#020617', particles: ['#38bdf8', '#facc15', '#ffffff'], themeIdx: 0 },
  { id: 66, name: 'Google Keep', desc: 'Nota adhesiva amarilla brillante.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #facc15 0%, #eab308 100%)', accent: '#ffffff', light: '#fef08a', dark: '#a16207', particles: ['#facc15', '#ffffff', '#fde047'], themeIdx: 5 },
  { id: 67, name: 'Grok', desc: 'Insignia diagonal moderna en negro.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #27272a 0%, #000000 100%)', accent: '#ffffff', light: '#a1a1aa', dark: '#000000', particles: ['#ffffff', '#94a3b8'], themeIdx: 6 },
  { id: 68, name: 'Rappi', desc: 'Naranja vibrante con el bigote clásico.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ff5a36 0%, #e11d00 100%)', accent: '#ffffff', light: '#fed7aa', dark: '#7c2d12', particles: ['#ff441f', '#ffffff', '#fde047'], themeIdx: 9 },
  { id: 69, name: 'Candy Crush Saga', desc: 'Caramelos brillantes llenos de color.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #38bdf8 0%, #ec4899 100%)', accent: '#ef4444', light: '#fde047', dark: '#9d174d', particles: ['#ef4444', '#facc15', '#4ade80', '#38bdf8'], themeIdx: 1 },
  { id: 70, name: 'WeChat', desc: 'Verde esmeralda con burbujas gemelas.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #22c55e 0%, #16a34a 100%)', accent: '#ffffff', light: '#86efac', dark: '#14532d', particles: ['#22c55e', '#ffffff', '#86efac'], themeIdx: 3 },
  { id: 71, name: 'Google Play Store', desc: 'Prisma multicolor de tienda Android.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #f8fafc 0%, #e2e8f0 100%)', accent: '#22c55e', light: '#ffffff', dark: '#94a3b8', particles: ['#00d2ff', '#00f076', '#ffbc00', '#ff3a44'], themeIdx: 3 },
  { id: 72, name: 'Pokémon GO', desc: 'Pokébola roja y blanca sobre cielo estelar.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #1d4ed8 0%, #0f172a 100%)', accent: '#ef4444', light: '#93c5fd', dark: '#020617', particles: ['#ef4444', '#ffffff', '#38bdf8'], themeIdx: 0 },
  { id: 73, name: 'FaceTime', desc: 'Cámara blanca sobre verde vivo.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #4ade80 0%, #16a34a 100%)', accent: '#ffffff', light: '#bbf7d0', dark: '#14532d', particles: ['#4ade80', '#ffffff', '#86efac'], themeIdx: 3 },
  { id: 74, name: 'Prime Video', desc: 'Azul streaming con sonrisa brillante.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #00a8e1 0%, #0f172a 100%)', accent: '#38bdf8', light: '#7dd3fc', dark: '#020617', particles: ['#00a8e1', '#ffffff', '#38bdf8'], themeIdx: 7 },
  { id: 75, name: 'Google Wallet', desc: 'Billetera multicolor con tarjetas.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #e2e8f0 100%)', accent: '#4285F4', light: '#ffffff', dark: '#94a3b8', particles: ['#4285F4', '#EA4335', '#FBBC05', '#34A853'], themeIdx: 0 },
  { id: 76, name: 'Disney+', desc: 'Azul profundo con arco estelar luminoso.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #113ccf 0%, #040714 100%)', accent: '#67e8f9', light: '#93c5fd', dark: '#020617', particles: ['#67e8f9', '#fef08a', '#ffffff'], themeIdx: 0 },
  { id: 77, name: 'Duolingo', desc: 'Búho verde divertido de idiomas.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #7ae80c 0%, #58CC02 100%)', accent: '#ffffff', light: '#d9f99d', dark: '#365314', particles: ['#58CC02', '#facc15', '#ffffff'], themeIdx: 3 },
  { id: 78, name: 'inDrive', desc: 'Verde lima neón con emblema iD.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #c0f025 0%, #65a30d 100%)', accent: '#18181b', light: '#ecfccb', dark: '#365314', particles: ['#b7f500', '#18181b', '#ffffff'], themeIdx: 3 },
  { id: 79, name: 'Kick', desc: 'Verde fosforescente streaming en vivo.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #09090b 0%, #000000 100%)', accent: '#53fc18', light: '#86efac', dark: '#052e16', particles: ['#53fc18', '#ffffff', '#22c55e'], themeIdx: 4 },
  { id: 80, name: 'Bancolombia', desc: 'Trazos tricolores curvos amarillo, azul y rojo oficiales.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #f1f5f9 100%)', accent: '#FDDA24', light: '#ffffff', dark: '#003893', particles: ['#FDDA24', '#003893', '#E31837'], themeIdx: 5 },
  { id: 81, name: 'Mercado Pago', desc: 'Celeste brillante con apretón de manos azul.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #00B5F1 0%, #007CC3 100%)', accent: '#ffffff', light: '#bae6fd', dark: '#0369a1', particles: ['#00B5F1', '#ffffff', '#7dd3fc'], themeIdx: 7 },
  { id: 82, name: 'Mercado Libre', desc: 'Amarillo intenso con emblema de compras.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #FFF159 0%, #F7CC00 100%)', accent: '#2D3277', light: '#fef08a', dark: '#a16207', particles: ['#FFF159', '#2D3277', '#ffffff'], themeIdx: 5 },
  { id: 83, name: 'Davivienda', desc: 'Rojo vibrante con la icónica casita sonriente blanca.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #FF2830 0%, #B80C12 100%)', accent: '#ffffff', light: '#fca5a5', dark: '#7f1d1d', particles: ['#FF2830', '#ffffff', '#fca5a5'], themeIdx: 2 },
  { id: 84, name: 'Amazon', desc: 'Blanco nítido con la sonrisa naranja clásica.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #f1f5f9 100%)', accent: '#FF9900', light: '#ffffff', dark: '#64748b', particles: ['#FF9900', '#111827', '#fde047'], themeIdx: 5 },
  { id: 85, name: 'Zoom', desc: 'Azul brillante con cámara de videollamadas.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #4DA1FF 0%, #0B5CFF 100%)', accent: '#ffffff', light: '#93c5fd', dark: '#1e3a8a', particles: ['#4DA1FF', '#ffffff', '#0B5CFF'], themeIdx: 0 },
  { id: 86, name: 'Google Earth', desc: 'Globo azul 3D para explorar todo el planeta.', cat: 'Redes y Pop', bg: 'linear-gradient(145deg, #ffffff 0%, #dbeafe 100%)', accent: '#1E88E5', light: '#ffffff', dark: '#0D47A1', particles: ['#1E88E5', '#90CAF9', '#ffffff'], themeIdx: 7 },
  { id: 87, name: 'PlayStation', desc: 'Azul intenso con emblema clásico PS brillante.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #0070D1 0%, #002D72 100%)', accent: '#38BDF8', light: '#93c5fd', dark: '#020617', particles: ['#0070D1', '#38BDF8', '#FACC15'], themeIdx: 0 },
  { id: 88, name: 'Xbox', desc: 'Esfera verde neón gamer con X plateada.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #107C10 0%, #052E16 100%)', accent: '#4ADE80', light: '#86efac', dark: '#020617', particles: ['#4ADE80', '#107C10', '#ffffff'], themeIdx: 3 },
  { id: 89, name: 'Nintendo', desc: 'Rojo clásico con controles blancos Joy-Con.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #E60012 0%, #99000C 100%)', accent: '#ffffff', light: '#fca5a5', dark: '#450a0a', particles: ['#E60012', '#ffffff', '#fca5a5'], themeIdx: 2 },
  { id: 90, name: 'GTA San Andreas', desc: 'Emblema legendario negro y oro de acción.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #1E293B 0%, #020617 100%)', accent: '#FACC15', light: '#fef08a', dark: '#000000', particles: ['#FACC15', '#ffffff', '#64748b'], themeIdx: 6 },
  { id: 91, name: 'Super Mario', desc: 'Gorra roja icónica con la gran M clásica.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #FF2A2A 0%, #B91C1C 100%)', accent: '#FEF08A', light: '#fca5a5', dark: '#7f1d1d', particles: ['#FF2A2A', '#FEF08A', '#ffffff'], themeIdx: 2 },
  { id: 92, name: 'Sonic', desc: 'Rayo azul supersónico con anillo dorado.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #38BDF8 0%, #1D4ED8 100%)', accent: '#FACC15', light: '#bae6fd', dark: '#1e3a8a', particles: ['#FACC15', '#38BDF8', '#ffffff'], themeIdx: 7 },
  { id: 93, name: 'Pac-Man', desc: 'Arcade retro neón con Pac-Man dorado.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #111827 0%, #090D24 100%)', accent: '#FACC15', light: '#60a5fa', dark: '#020617', particles: ['#FACC15', '#2563EB', '#ffffff'], themeIdx: 4, animated: 'lightning' },
  { id: 94, name: 'Angry Birds', desc: 'Pájaro rojo clásico de lanzamiento arcade.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #60A5FA 0%, #1D4ED8 100%)', accent: '#DC2626', light: '#bfdbfe', dark: '#1e3a8a', particles: ['#DC2626', '#FBBF24', '#ffffff'], themeIdx: 0 },
  { id: 95, name: 'Tetris', desc: 'Bloques neón clásicos de encaje arcade.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #1E1B4B 0%, #0F172A 100%)', accent: '#A855F7', light: '#e9d5ff', dark: '#020617', particles: ['#A855F7', '#22D3EE', '#FACC15', '#EF4444'], themeIdx: 8 },
  { id: 96, name: 'Hill Climb Racing', desc: 'Jeep rojo escalando colinas verdes sin fin.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #38BDF8 0%, #16A34A 100%)', accent: '#EF4444', light: '#bae6fd', dark: '#14532d', particles: ['#EF4444', '#22C55E', '#FDE047'], themeIdx: 3 },
  { id: 97, name: 'Flappy Bird', desc: 'Pajarito amarillo arcade entre tubos verdes.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #4EC0CA 0%, #2C8A94 100%)', accent: '#FACC15', light: '#a5f3fc', dark: '#155e75', particles: ['#FACC15', '#73BF2E', '#ffffff'], themeIdx: 7 },
  { id: 98, name: 'Piano Tiles', desc: 'Teclas blancas y negras de ritmo veloz.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #F8FAFC 0%, #CBD5E1 100%)', accent: '#38BDF8', light: '#ffffff', dark: '#0F172A', particles: ['#0F172A', '#38BDF8', '#ffffff'], themeIdx: 6 },
  { id: 99, name: 'Dominó', desc: 'Ficha blanca clásica 6-6 sobre tapete verde.', cat: 'Clásicos', bg: 'linear-gradient(145deg, #15803D 0%, #052E16 100%)', accent: '#FEF08A', light: '#86efac', dark: '#020617', particles: ['#FFFBEB', '#15803D', '#DC2626'], themeIdx: 3 },
  { id: 100, name: 'Ajedrez', desc: 'Rey dorado coronado sobre tablero maestro.', cat: 'Energía y Épicos', bg: 'linear-gradient(145deg, #1E293B 0%, #090D16 100%)', accent: '#FACC15', light: '#fde68a', dark: '#020617', particles: ['#FACC15', '#FEF08A', '#38BDF8'], themeIdx: 9, animated: 'master' },
];

export const SKINS: SkinDefinition[] = SKIN_SPECS.map((s) => ({
  id: s.id,
  name: s.name,
  description: s.desc,
  category: s.cat,
  baseBg: s.bg,
  accentBg: s.accent,
  borderLight: s.light,
  borderDark: s.dark,
  particleColors: s.particles,
  animated: s.animated,
}));

export function getSkinById(id: number): SkinDefinition {
  return SKINS.find((s) => s.id === id) || SKINS[0];
}

export type SkinMaterial = 'classic' | 'neon' | 'wood' | 'crystal' | 'plush' | 'gold';

export interface SkinStageTheme {
  screenBg: string;
  boardBg: string;
  cellBg: string;
  gridLine: string;
  boardBorderColor: string;
  boardGlow?: string;
  accentColor: string;
  material: SkinMaterial;
}

const STAGE_THEMES: SkinStageTheme[] = [
  // 0: Classic Royal Blue
  {
    screenBg: 'radial-gradient(circle at 50% 22%, #3b6fd8 0%, #264ea8 55%, #18367a 100%)',
    boardBg: '#101b38',
    cellBg: '#17264d',
    gridLine: '#21366b',
    boardBorderColor: '#4f86ff',
    accentColor: '#60a5fa',
    material: 'classic',
  },
  // 1: Rose Velvet
  {
    screenBg: 'radial-gradient(circle at 50% 22%, #e87996 0%, #be4d6b 55%, #8a2c48 100%)',
    boardBg: '#2b101d',
    cellBg: '#3a1628',
    gridLine: '#522039',
    boardBorderColor: '#f9a8d4',
    accentColor: '#fbcfe8',
    material: 'plush',
  },
  // 2: Ruby Crimson
  {
    screenBg: 'radial-gradient(circle at 50% 22%, #b92b3a 0%, #7d1522 55%, #470911 100%)',
    boardBg: '#1b070c',
    cellBg: '#270b14',
    gridLine: '#3d1220',
    boardBorderColor: '#fb7185',
    boardGlow: '0 0 24px rgba(251, 113, 133, 0.35)',
    accentColor: '#fb7185',
    material: 'classic',
  },
  // 3: Emerald Matrix
  {
    screenBg: 'radial-gradient(circle at 50% 22%, #1d9a66 0%, #116b46 55%, #09452c 100%)',
    boardBg: '#092418',
    cellBg: '#0f3323',
    gridLine: '#174a34',
    boardBorderColor: '#34d399',
    accentColor: '#4ade80',
    material: 'classic',
  },
  // 4: Cyber Neon
  {
    screenBg: 'radial-gradient(circle at 50% 22%, #1f1654 0%, #100b33 55%, #060417 100%)',
    boardBg: '#07081c',
    cellBg: '#0d1030',
    gridLine: '#1d225c',
    boardBorderColor: '#22d3ee',
    boardGlow: '0 0 32px rgba(34, 211, 238, 0.48), 0 0 12px rgba(236, 72, 153, 0.35)',
    accentColor: '#22d3ee',
    material: 'neon',
  },
  // 5: Golden Amber
  {
    screenBg: 'radial-gradient(circle at 50% 22%, #c9922c 0%, #9c6b17 55%, #6e480a 100%)',
    boardBg: '#291c08',
    cellBg: '#38270d',
    gridLine: '#4f3814',
    boardBorderColor: '#facc15',
    accentColor: '#fde047',
    material: 'classic',
  },
  // 6: Deep Indigo Slate
  {
    screenBg: 'radial-gradient(circle at 50% 22%, #475569 0%, #334155 55%, #1e293b 100%)',
    boardBg: '#0f172a',
    cellBg: '#1e293b',
    gridLine: '#334155',
    boardBorderColor: '#94a3b8',
    accentColor: '#cbd5e1',
    material: 'classic',
  },
  // 7: Arctic Crystal
  {
    screenBg: 'radial-gradient(circle at 50% 22%, #298ec4 0%, #186294 55%, #0d3e63 100%)',
    boardBg: '#091f36',
    cellBg: '#0f2d4c',
    gridLine: '#194570',
    boardBorderColor: '#7dd3fc',
    boardGlow: '0 0 26px rgba(125, 211, 252, 0.36)',
    accentColor: '#7dd3fc',
    material: 'crystal',
  },
  // 8: Royal Amethyst
  {
    screenBg: 'radial-gradient(circle at 50% 22%, #7033b5 0%, #491b80 55%, #2b0d4f 100%)',
    boardBg: '#160829',
    cellBg: '#210d3d',
    gridLine: '#32165c',
    boardBorderColor: '#e879f9',
    boardGlow: '0 0 26px rgba(232, 121, 249, 0.35)',
    accentColor: '#e879f9',
    material: 'crystal',
  },
  // 9: Supreme Sunset Gold
  {
    screenBg: 'radial-gradient(circle at 50% 22%, #d95d32 0%, #a83a19 55%, #6e1f0a 100%)',
    boardBg: '#240f08',
    cellBg: '#33160d',
    gridLine: '#4d2215',
    boardBorderColor: '#fde047',
    boardGlow: '0 0 28px rgba(250, 204, 21, 0.42)',
    accentColor: '#fde047',
    material: 'gold',
  },
];

export function getSkinStageTheme(skinId: number): SkinStageTheme {
  const spec = SKIN_SPECS.find((s) => s.id === skinId);
  if (spec) {
    return STAGE_THEMES[spec.themeIdx % STAGE_THEMES.length];
  }
  return STAGE_THEMES[0];
}
