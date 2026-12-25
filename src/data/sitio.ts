// Direcciones que se repiten por toda la página.
export const WHATSAPP_NUMERO = '5353770707';
export const WHATSAPP = `https://wa.me/${WHATSAPP_NUMERO}`;
export const TELEGRAM = 'https://t.me/MipyUtil';
export const WEB_APP = 'https://mipyutilweb.vercel.app/';

const DESCARGAS = 'https://github.com/rmc03/Landing-MiPyUtil/releases/latest/download';

// Tamaños de la versión 1.8.7 publicada en las releases del repo. Revisarlos
// cuando cambien mucho los instaladores.
export const INSTALADORES = {
  android: { url: `${DESCARGAS}/MiPyUtil.apk`, peso: '24 MB' },
  universal: { url: `${DESCARGAS}/MiPyUtil-universal.apk`, peso: '42 MB' },
  windows: { url: `${DESCARGAS}/MiPyUtil-Setup.exe`, peso: '20 MB' }
};

export const enlaceWhatsApp = (mensaje: string): string => `${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
