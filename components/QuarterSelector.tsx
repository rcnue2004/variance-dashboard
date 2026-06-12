"use client";

interface Props {
  quarters: { quarter: string; calendar: string }[];
  selected: string;
  onSelect: (quarter: string) => void;
}

export default function QuarterSelector({ quarters, selected, onSelect }: Props) {
  return (
    <div className="inline-flex rounded-lg border border-surface-border bg-surface-raised p-1">
      {quarters.map((q) => (
        <button
          key={q.quarter}
          onClick={() => onSelect(q.quarter)}
          title={q.calendar}
          className={`px-4 py-1.5 text-sm rounded-md transition-colors ${
            selected === q.quarter
              ? "bg-blue-600 text-white font-medium"
              : "text-gray-400 hover:text-gray-200"
          }`}
        >
          {q.quarter.replace("FY25 ", "")}
        </button>
      ))}
    </div>
  );
}
