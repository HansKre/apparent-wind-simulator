import { useAtom } from "jotai";
import { simulationConfigAtom } from "../../state/settingsAtoms";
import { CONFIG_FIELDS } from "../../utils/simulationConfig";
import { NumberField } from "./NumberField";

function toTestId(key: string): string {
  return `config-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}-input`;
}

export function SimulationConfigPanel() {
  const [config, setConfig] = useAtom(simulationConfigAtom);

  return (
    <div
      className="glass rounded-2xl p-6 shadow-xl space-y-4 text-sm"
      data-testid="simulation-config-panel"
    >
      {CONFIG_FIELDS.map((field) => (
        <NumberField
          key={field.key}
          label={field.label}
          value={config[field.key]}
          min={field.min}
          max={field.max}
          step={field.step}
          onCommit={(value) => setConfig({ ...config, [field.key]: value })}
          testId={toTestId(field.key)}
        />
      ))}
    </div>
  );
}
