export function ProgressSteps({ total, currentIndex }: { total: number; currentIndex: number }) {
  return (
    <div className="flex gap-1.5 mb-4">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className="flex-1 h-[3px] rounded-sm transition-colors"
          style={{
            background: i < currentIndex ? "var(--green)" : i === currentIndex ? "var(--lime)" : "var(--line)",
          }}
        />
      ))}
    </div>
  );
}
