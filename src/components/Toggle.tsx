interface ToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label?: string;
}

export function Toggle({ enabled, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={`toggle-switch ${enabled ? 'toggle-switch-on' : 'toggle-switch-off'}`}
      role="switch"
      aria-checked={enabled}
    >
      <span
        className={`toggle-thumb ${enabled ? 'translate-x-6' : 'translate-x-1'}`}
      />
      {label && (
        <span className="ml-3 text-sm text-dark-100 font-mono">{label}</span>
      )}
    </button>
  );
}
