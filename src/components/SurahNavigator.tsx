import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { SurahIndexItem } from "@/data/quran";

interface SurahNavigatorProps {
  items: SurahIndexItem[];
  selected: number;
  onSelect: (number: number) => void;
}

export function SurahNavigator({ items, selected, onSelect }: SurahNavigatorProps) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;
    return items.filter((surah) =>
      [surah.name, surah.arabicName, surah.meaning, String(surah.number)].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  }, [items, query]);

  return (
    <aside className="surah-sidebar" aria-label="Surah navigator">
      <div className="sidebar-heading">
        <span>Library</span>
        <span>{items.length} surahs</span>
      </div>
      <label className="search-field">
        <Search size={16} aria-hidden="true" />
        <span className="sr-only">Find a surah</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a surah" />
        {query ? (
          <button type="button" aria-label="Clear surah search" onClick={() => setQuery("")}>
            <X size={14} />
          </button>
        ) : null}
      </label>
      <div className="surah-list">
        {filtered.map((surah) => (
          <button
            type="button"
            key={surah.number}
            className={`surah-list-item${selected === surah.number ? " is-active" : ""}`}
            onClick={() => onSelect(surah.number)}
            aria-current={selected === surah.number ? "true" : undefined}
          >
            <span className="surah-list-number">{String(surah.number).padStart(2, "0")}</span>
            <span className="surah-list-copy">
              <strong>{surah.name}</strong>
              <small>{surah.meaning}</small>
            </span>
            <span className="surah-list-arabic" lang="ar" dir="rtl">{surah.arabicName}</span>
          </button>
        ))}
        {filtered.length === 0 ? <p className="empty-search">No surah matches “{query}”.</p> : null}
      </div>
    </aside>
  );
}
