interface ChipSelectProps {
  chips: { id: string; text: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function ChipSelect({
  chips,
  value,
  onChange,
  placeholder = 'Or type your own…',
}: ChipSelectProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => onChange(chip.text)}
            className={`px-4 py-2.5 rounded-full text-sm min-h-[44px] transition-colors ${
              value === chip.text
                ? 'bg-stone-600 text-stone-50'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            {chip.text}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-2xl border border-stone-200 bg-white text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-300 min-h-[48px]"
      />
    </div>
  );
}
