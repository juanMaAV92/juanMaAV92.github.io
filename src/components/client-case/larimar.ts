const desktop = (name: string) => ({ src: `/larimar/${name}.webp`, width: 1600, height: 1000 });
const phone = (name: string) => ({ src: `/larimar/${name}.webp`, width: 780, height: 1328 });

export const larimarImages = {
  hero: desktop('home'),
  shots: [desktop('talleres'), desktop('inscripcion'), desktop('validar')],
  phones: [phone('m-home'), phone('m-inscripcion')],
};
