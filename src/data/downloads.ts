// Instaladores de las apps. Todas publican en `homebrew-tap`, con su nombre en la etiqueta.
// Al publicar una versión basta con cambiar aquí el número.
const HOST = 'https://github.com/juanMaAV92/homebrew-tap/releases';

const app = (name: string, tag: string, version: string) => ({
  version,
  page: `${HOST}/tag/${tag}-v${version}`,
  mac: `${HOST}/download/${tag}-v${version}/${name}-${version}-macos.dmg`,
  windows: `${HOST}/download/${tag}-v${version}/${name}-${version}-windows-setup.exe`,
});

export const downloads = {
  pondif: app('Pondif', 'pondif', '1.0.0-beta.2'),
};
