export function TimeInput({
  name,
  defaultValue,
  className,
}: {
  name: string;
  defaultValue?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className ?? ''}`}>
      <input
        type="time"
        name={name}
        defaultValue={defaultValue}
        className="h-full w-full rounded-xl bg-transparent px-3.5 text-sm text-slate-950 outline-none [color-scheme:light]"
      />
    </div>
  );
}
