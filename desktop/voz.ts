// Voz del asistente con lo que trae el navegador: síntesis de voz para hablar y reconocimiento para escuchar.
// El reconocimiento no existe en todos los navegadores (Brave y Firefox lo bloquean o no lo tienen).

type Reconocedor = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

const ClaseReconocedor = (): (new () => Reconocedor) | null => {
  const w = window as unknown as { SpeechRecognition?: new () => Reconocedor; webkitSpeechRecognition?: new () => Reconocedor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

export const puedeHablar = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const puedeEscuchar = () => typeof window !== 'undefined' && !!ClaseReconocedor();

// Quita marcas de formato para que no las lea en voz alta.
const limpiar = (t: string) =>
  t
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_#>`~]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, 'el enlace')
    .replace(/\s+/g, ' ')
    .trim();

function elegirVoz(): SpeechSynthesisVoice | null {
  const voces = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es'));
  if (!voces.length) return null;
  const pref = ['es-cr', 'es-mx', 'es-us', 'es-419', 'es-co', 'es-es'];
  const femenina = /(paulina|sabina|helena|elvira|dalia|monica|mónica|lucia|lucía|francisca|female|mujer|google español de estados unidos)/i;
  const orden = (v: SpeechSynthesisVoice) => {
    const i = pref.indexOf(v.lang.toLowerCase());
    return (i < 0 ? 9 : i) - (femenina.test(v.name) ? 0.5 : 0) - (v.localService ? 0 : 0.2);
  };
  return voces.sort((a, b) => orden(a) - orden(b))[0];
}

// Las voces cargan después en algunos navegadores.
if (puedeHablar()) {
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  } catch {
    /* sin voces */
  }
}

export function callar() {
  if (puedeHablar()) window.speechSynthesis.cancel();
}

export function hablar(texto: string, onFin?: () => void) {
  if (!puedeHablar()) {
    onFin?.();
    return;
  }
  callar();
  const u = new SpeechSynthesisUtterance(limpiar(texto));
  const voz = elegirVoz();
  if (voz) u.voice = voz;
  u.lang = voz?.lang ?? 'es-MX';
  u.rate = 1.02;
  u.pitch = 1.05;
  u.onend = () => onFin?.();
  u.onerror = () => onFin?.();
  window.speechSynthesis.speak(u);
}

let actual: Reconocedor | null = null;

export function dejarDeEscuchar() {
  try {
    actual?.stop();
  } catch {
    /* ya terminó */
  }
}

// Escucha una frase. Llama onParcial mientras habla y onFinal con el texto completo.
export function escuchar(h: { onParcial?: (t: string) => void; onFinal: (t: string) => void; onError: (msg: string) => void; onFin?: () => void }) {
  const C = ClaseReconocedor();
  if (!C) {
    h.onError('Tu navegador no permite dictar por voz. Escribe tu pregunta, o abre el sitio en Chrome o Edge.');
    return;
  }
  callar();
  dejarDeEscuchar();
  const r = new C();
  actual = r;
  r.lang = 'es-CR';
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  let final = '';
  r.onresult = (e) => {
    let parcial = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i];
      if (res.isFinal) final += res[0].transcript;
      else parcial += res[0].transcript;
    }
    h.onParcial?.((final + parcial).trim());
  };
  r.onerror = (e) => {
    const msg =
      e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Para hablar conmigo, permite el uso del micrófono en tu navegador.'
        : e.error === 'network'
          ? 'Tu navegador bloquea el dictado por voz (Brave lo hace). Escribe tu pregunta, o abre el sitio en Chrome o Edge.'
          : e.error === 'no-speech'
            ? 'No te escuché. Toca el micrófono e inténtalo de nuevo.'
            : 'No pude usar el micrófono. Escribe tu pregunta.';
    h.onError(msg);
  };
  r.onend = () => {
    actual = null;
    if (final.trim()) h.onFinal(final.trim());
    h.onFin?.();
  };
  try {
    r.start();
  } catch {
    h.onError('No pude usar el micrófono. Escribe tu pregunta.');
  }
}
