"use client";

export default function Commentary({ lines }: { lines: string[] }) {
  return (
    <ul className="space-y-2.5">
      {lines.map((line, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-gray-300">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
          {line}
        </li>
      ))}
    </ul>
  );
}
