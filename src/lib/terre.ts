// Les continents, en une grille de 180 x 90 cases (2 degrés chacune), de haut en bas.
// Source : Natural Earth (domaine public). Chaque chiffre hexadécimal vaut 4 cases ;
// « z147. » veut dire 147 zéros de suite, « x9. » 9 f de suite.
const GRILLE =
  'z147.7fc01ffcz35.3x9.ez13.6z20.5ff1ffffff0000f8z8.7cz16.20033e1ffffff00006000001000068z16.e8afc007ffffz9.30003' +
  'ffc001c8z10.fc9b7f003fffez9.4043fffffc0c0000007f001bfef7ff03x13.9ex11.c007x25.87f79ffffez9.3x25.834002z14.7x42' +
  '.e00x9.08380f8000003e7x18.e01x8.e01e003800000fe7x16.3f000780fffffe01f4z8.7e3x14.d2300003001fffff80fe000000182c' +
  '7x14.00fz8.ffffff9ff8000003828x14.c00ez8.7fffff9ffc000006cx17.c0cz8.3x8.c000000x18.4z10.1fffffff86000000x18.4z' +
  '11.fffffffc10000007x16.e4z11.fffffffe00000007fff97cx10.cz12.ffffffe00000003f1bf03cx10.8cz11.ffffffc00000007e26' +
  'fffe7x8.e08z11.ffffff800000007c00dffe7fffffff8c08z11.7fffffz8.38e04x11.e63z12.3fffffz8.1fe000x10.c4fz12.1ffffc' +
  'z8.3ff801x10.e1z14.ffff8z8.7ffex12.ez15.3fc0cz8.7ffffffdx8.ez15.5f80400000001fffffefex8.cz15.2f8z9.3fffffeff4d' +
  'ffffffcz16.780400000003ffffff7ff0ffffff2z16.784100000003ffffffbfe07fcff4z17.3cc060000003ffffffbfe03f07e8z18.fc' +
  'z8.3ffffff9f801e07f02z18.fz8.7ffffffde001c01f02z18.3z8.3fffffff8001c01f8z19.1070000003fffffff6000c01301z19.fff' +
  '000001fffffffe0008010008z18.1ff800000fffffffe0002008008z18.1fff00000787ffffc000002c18z19.1fff80000001ffff80000' +
  '01438z19.3fff80000001ffff0000001c78z19.3fffe0000003fffe0000000c7a08z17.3ffffc000001fffc00000006720f8z16.7fffff' +
  '000000fffc000000020003ez16.3fffff800000fffc00000001c001fz16.1fffff000000fffcz12.58z15.1fffff0000007ffcz30.ffff' +
  'e000000fffc2z9.1c4z17.ffffe000000fffc6z9.fc6z17.3fffe000000x20.ez13.1fffc000000fff0ez8.1fffz17.1fffc0000007ff0' +
  'cz8.ffff8z16.1fff80000007ff0c00000001ffffcz16.1ffc00000007fe0800000001ffffcz16.3ffc00000003fcz9.1ffffez16.3ff8' +
  '00000003fcz9.1ffffez16.3ff800000001f8z10.ffffez16.3ffz8.1fz11.f07fcz16.3fcz21.801f8z16.7fcz24.f8004z13.7fz29.6' +
  'z13.7ez25.10008z13.7cz25.10018z13.78z28.3z14.f8z43.f8z43.fz44.7z44.38z224.2z44.cz13.1e000f9fffffez18.cz11.13ff' +
  'f87x9.z16.7e00000001x8.3x11.ez10.38603f000001x22.e000001x9.c000007x22.800019x9.800001x24.00004x9.e00070x25.800' +
  '007x10.61e1x24.e000007x39.c00c23x40.z91.';

const cases = GRILLE.replace(/([zx])(\d+)\./g, (_, c, n) => (c === 'z' ? '0' : 'f').repeat(Number(n)));

/** Vrai si ce point est sur la terre ferme (latitude et longitude en degrés). */
export function terreFerme(lat: number, lon: number): boolean {
  const colonne = Math.floor((((lon + 180) % 360) + 360) % 360 / 2);
  const ligne = Math.min(89, Math.max(0, Math.floor((90 - lat) / 2)));
  const i = ligne * 180 + colonne;
  return ((parseInt(cases[i >> 2], 16) >> (3 - (i & 3))) & 1) === 1;
}
