// @ts-check
import { defineConfig } from 'astro/config';

// User page → se sirve en el dominio raíz, por eso NO lleva `base`.
export default defineConfig({
  site: 'https://juanMaAV92.github.io',
  // Astro 7 recorta los espacios con reglas JSX por defecto y pega palabras entre elementos en línea.
  compressHTML: true,
  // Mismos navegadores que soportaba el build anterior: sin esto el CSS sale con `width<=560px`,
  // que Safari anterior a 16.4 ignora.
  vite: { build: { cssTarget: ['chrome87', 'edge88', 'firefox78', 'safari14'] } },
  markdown: {
    shikiConfig: {
      theme: 'one-dark-pro',
      wrap: false,
    },
  },
});
