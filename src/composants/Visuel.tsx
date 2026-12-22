import type { Illustration, Projet } from '../projets/types';

// Un dessin simple par projet, en deux teintes : le trait et le creux.
// Dans la page d'un projet qui a une photo, elle remplace le dessin.

const CREUX = '#38294b';
const trait = { fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function Robot() {
  return (
    <>
      <path d="M90 246H390" {...trait} />
      <g {...trait} strokeWidth={3} strokeDasharray="7 9" opacity={0.55}>
        <path d="M240 200V62M178 74A142 142 0 0 1 302 74" />
      </g>
      <g transform="rotate(10 240 206)">
        <rect x={208} y={76} width={64} height={122} rx={9} fill="currentColor" />
        <rect x={219} y={90} width={42} height={24} rx={4} fill={CREUX} />
        <path d="M221 134h38M221 150h38M221 166h24" stroke={CREUX} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
      </g>
      <circle cx={240} cy={206} r={40} fill={CREUX} stroke="currentColor" strokeWidth={11} />
      <circle cx={240} cy={206} r={9} fill="currentColor" />
    </>
  );
}

function Serre() {
  return (
    <>
      <path d="M132 246V128L240 62l108 66v118z" fill={CREUX} opacity={0.75} />
      <path d="M96 246H384M132 246V128L240 62l108 66v118M132 128H348" {...trait} />
      <path d="M186 95v33M294 95v33" {...trait} strokeWidth={3} opacity={0.5} />
      <path d="M240 212V160" {...trait} />
      <path d="M240 184c-34 2-46-14-48-36 28-2 46 10 48 36z" fill="currentColor" />
      <path d="M240 172c0-26 16-38 44-36 0 24-14 38-44 36z" fill="currentColor" opacity={0.65} />
      <path d="M212 210h56l-7 34h-42z" fill="currentColor" />
    </>
  );
}

function Orbite() {
  return (
    <>
      <g transform="rotate(-24 240 152)">
        <path d="M86 152a154 48 0 0 1 308 0" {...trait} strokeWidth={3} opacity={0.5} />
      </g>
      <circle cx={240} cy={152} r={82} fill={CREUX} stroke="currentColor" strokeWidth={5} />
      <g {...trait} strokeWidth={3} opacity={0.5}>
        <ellipse cx={240} cy={152} rx={36} ry={82} />
        <path d="M158 152H322M170 110H310M170 194H310" />
      </g>
      <g transform="rotate(-24 240 152)">
        <path d="M86 152a154 48 0 0 0 308 0" {...trait} />
        <g transform="translate(318 193) rotate(14)" fill="currentColor">
          <rect x={-12} y={-12} width={24} height={24} rx={4} />
          <rect x={-46} y={-8} width={28} height={16} rx={2} />
          <rect x={18} y={-8} width={28} height={16} rx={2} />
        </g>
      </g>
    </>
  );
}

function Budget() {
  return (
    <>
      <rect x={104} y={56} width={272} height={190} rx={10} fill={CREUX} stroke="currentColor" strokeWidth={5} />
      <path d="M104 94H376" {...trait} />
      <path d="M126 75h60" {...trait} strokeWidth={7} />
      {[46, 74, 58, 98, 82].map((h, i) => (
        <rect key={h} x={134 + i * 28} y={222 - h} width={17} height={h} rx={3} fill="currentColor" opacity={i === 3 ? 1 : 0.45} />
      ))}
      {[126, 154, 182, 210].map((y, i) => (
        <path key={y} d={`M298 ${y}h${[50, 36, 54, 28][i]}`} {...trait} opacity={0.6} />
      ))}
    </>
  );
}

function Tourelle() {
  return (
    <>
      <path d="M90 250H390" {...trait} />
      <path d="M186 250l12-30h84l12 30z" fill="currentColor" />
      <rect x={226} y={186} width={28} height={36} fill="currentColor" opacity={0.6} />
      <path d="M188 118v52a18 18 0 0 0 18 18h68a18 18 0 0 0 18-18v-52" {...trait} strokeWidth={9} />
      <rect x={200} y={84} width={80} height={72} rx={10} fill="currentColor" />
      <circle cx={240} cy={120} r={25} fill={CREUX} />
      <circle cx={240} cy={120} r={13} fill="currentColor" />
      <g {...trait} strokeWidth={3} strokeDasharray="7 9" opacity={0.6}>
        <path d="M340 72a72 72 0 0 1 0 96M138 208a110 30 0 0 0 28 20M342 208a110 30 0 0 1-28 20" />
      </g>
    </>
  );
}

function Pong() {
  return (
    <>
      <rect x={104} y={56} width={272} height={190} rx={10} fill={CREUX} stroke="currentColor" strokeWidth={5} />
      <path d="M104 88H376" {...trait} />
      <g fill="currentColor">
        <circle cx={122} cy={72} r={4} />
        <circle cx={136} cy={72} r={4} />
        <rect x={126} y={112} width={9} height={50} rx={2} />
        <rect x={345} y={152} width={9} height={50} rx={2} />
        <rect x={284} y={128} width={13} height={13} rx={2} />
      </g>
      <path d="M240 104V232" stroke="currentColor" strokeWidth={4} strokeDasharray="10 10" opacity={0.45} />
    </>
  );
}

const dessins: Record<Illustration, typeof Robot> = {
  robot: Robot,
  serre: Serre,
  orbite: Orbite,
  budget: Budget,
  tourelle: Tourelle,
  pong: Pong,
};

/** Sur l'accueil, `dessin` garde le dessin même si le projet a une photo : les cartes restent homogènes. */
export default function Visuel({ projet, dessin = false }: { projet: Projet; dessin?: boolean }) {
  if (projet.photo && !dessin) return <img className="visuel" src={projet.photo} alt="" />;
  const Dessin = dessins[projet.illustration];
  return (
    <svg className="visuel" viewBox="0 0 480 300" aria-hidden="true">
      <Dessin />
    </svg>
  );
}
