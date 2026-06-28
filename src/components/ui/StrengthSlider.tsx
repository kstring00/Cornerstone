interface StrengthSliderProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  lowLabel?: string;
  highLabel?: string;
}

export function StrengthSlider({
  value,
  onChange,
  label = 'Urge strength',
  lowLabel = 'Mild',
  highLabel = 'Intense',
}: StrengthSliderProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-baseline">
        <span className="text-stone-600 text-sm">{label}</span>
        <span className="text-3xl font-light text-stone-700 tabular-nums">
          {value}
        </span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-3 appearance-none rounded-full bg-stone-200 accent-stone-600 cursor-pointer"
        style={{ minHeight: '44px' }}
      />
      <div className="flex justify-between text-xs text-stone-400 px-1">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  );
}
