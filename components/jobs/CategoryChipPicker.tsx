import type { Category, CategoryId } from "@/lib/types/domain";

export function CategoryChipPicker({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: CategoryId | "";
  onChange: (id: CategoryId) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5 mb-2.5">
      {categories.map((c) => {
        const selected = value === c.id;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onChange(c.id)}
            className="px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors"
            style={{
              borderColor: selected ? c.color : "var(--line)",
              background: selected ? `${c.color}33` : "transparent",
              color: selected ? c.color : "var(--muted)",
            }}
          >
            {c.label}
          </button>
        );
      })}
    </div>
  );
}
