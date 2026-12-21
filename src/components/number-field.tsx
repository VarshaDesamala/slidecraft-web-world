import { useId } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type NumberFieldProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** Text shown before the number, such as ₹. */
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
};

/** A labelled number box. An empty box counts as 0. */
export function NumberField({ label, value, onChange, prefix, suffix, step, min = 0 }: NumberFieldProps) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        {prefix && <span className="text-sm text-muted-foreground">{prefix}</span>}
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          {...(step === undefined ? {} : { step })}
          value={value === 0 ? "" : value}
          placeholder="0"
          onChange={(event) => {
            const next = Number(event.target.value);
            onChange(Number.isFinite(next) ? next : 0);
          }}
          className="bg-card"
        />
        {suffix && <span className="shrink-0 text-sm text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}
