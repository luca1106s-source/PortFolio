/** Pense-bête visible seulement pendant le développement (npm run dev). */
export default function Note({ dev, points }: { dev: boolean; points?: string[] }) {
  if (!dev || !points?.length) return null;
  return (
    <aside className="note">
      <strong>À compléter (invisible en ligne)</strong>
      <ul>
        {points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </aside>
  );
}
