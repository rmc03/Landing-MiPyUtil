// La tasa del dólar (elTOQUE) que usan los precios y la calculadora.
// La sirve la función pública `tasa-publica` de Supabase (solo lectura; ver
// supabase/functions/tasa-publica), que devuelve el dólar y su antigüedad.

export const TASA_URL =
  import.meta.env.PUBLIC_TASA_URL ?? 'https://sqnrvtwrvgxszkxuuyjb.supabase.co/functions/v1/tasa-publica';
// Pasadas estas horas sin actualizarse, la landing no usa la tasa.
export const HORAS_TASA_VIEJA = 24;

export interface Tasa {
  usd: number;
  tomadaEn: string;
  edadSeg: number;
  recibidoMs: number;
}

const CLAVE_CACHE = 'mipyutil:tasa-usd';
// Una tasa guardada en el navegador se reutiliza este tiempo sin volver a pedirla.
const VIGENCIA_CACHE_MS = 10 * 60 * 1000;
const ESPERA_MAX_MS = 4000;

// Monto con separador de miles "." y coma decimal, sin redondear: solo se
// limpia el error de coma flotante a centavos (2266.5 sale "2.266,5").
export const formatoMonto = (n: number): string => {
  const [entera, decimales] = (Math.round(n * 100) / 100).toFixed(2).split('.');
  const miles = entera.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const dec = decimales.replace(/0+$/, '');
  return dec ? `${miles},${dec}` : miles;
};

// Fecha y hora de Cuba a partir del instante que manda el servidor: no depende
// del reloj del teléfono, que en Cuba suele estar mal puesto.
export const textoHora = (iso: string): string =>
  new Intl.DateTimeFormat('es', {
    timeZone: 'America/Havana',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(new Date(iso));

const validar = (x: any): Tasa | null => {
  const usd = Number(x?.usd);
  const edadSeg = Number(x?.edadSeg);
  const recibidoMs = Number(x?.recibidoMs);
  if (!Number.isFinite(usd) || usd <= 0) return null;
  if (!Number.isFinite(edadSeg) || edadSeg < 0 || !Number.isFinite(recibidoMs)) return null;
  if (typeof x?.tomadaEn !== 'string' || Number.isNaN(Date.parse(x.tomadaEn))) return null;
  return { usd, tomadaEn: x.tomadaEn, edadSeg, recibidoMs };
};

const leerCache = (): Tasa | null => {
  try {
    const crudo = localStorage.getItem(CLAVE_CACHE);
    return crudo ? validar(JSON.parse(crudo)) : null;
  } catch {
    return null;
  }
};

// Antigüedad de la tasa: la que calculó el servidor al responder, más lo que
// pasó desde entonces en este navegador (diferencia de relojes propios, válida
// aunque la fecha del teléfono esté mal).
const edadActualSeg = (t: Tasa): number => t.edadSeg + Math.max(0, (Date.now() - t.recibidoMs) / 1000);

const pedirTasa = async (url: string): Promise<Tasa | null> => {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), ESPERA_MAX_MS);
  try {
    const res = await fetch(url, { signal: controlador.signal });
    if (!res.ok) return null;
    const cuerpo = await res.json();
    const tasa = validar({
      usd: cuerpo?.usd,
      tomadaEn: cuerpo?.tomada_en,
      edadSeg: cuerpo?.edad_seg,
      recibidoMs: Date.now()
    });
    if (tasa) {
      try {
        localStorage.setItem(CLAVE_CACHE, JSON.stringify(tasa));
      } catch {
        /* sin almacenamiento: se pide de nuevo la próxima vez */
      }
    }
    return tasa;
  } catch {
    return null;
  } finally {
    clearTimeout(temporizador);
  }
};

// La petición en curso, para que dos secciones no la pidan a la vez.
let enCurso: Promise<Tasa | null> | null = null;

// Tasa fresca de la caché local si la hay; si no, la pide. Si la consulta falla
// devuelve la última guardada (aunque sea vieja) para que quien decide sea la
// regla de antigüedad máxima, no la red.
const obtenerTasa = async (url: string): Promise<Tasa | null> => {
  const guardada = leerCache();
  if (guardada) {
    const transcurrido = Date.now() - guardada.recibidoMs;
    if (transcurrido >= 0 && transcurrido < VIGENCIA_CACHE_MS) return guardada;
  }
  enCurso ??= pedirTasa(url).finally(() => {
    enCurso = null;
  });
  return (await enCurso) ?? guardada;
};

// Solo hay tasa cuando es reciente; si no, `null`.
export const tasaVigente = async (url: string, maxEdadSeg: number): Promise<Tasa | null> => {
  const tasa = url ? await obtenerTasa(url) : null;
  return tasa !== null && edadActualSeg(tasa) <= maxEdadSeg ? tasa : null;
};
