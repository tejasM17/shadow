import { Switch } from "../ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

export function A11yToggle({ label, checked, onChange, description }: {
  label: string;
  checked: boolean;
  onChange: () => void;
  description?: string;
}) {
  const control = (
    <label className="toggle-control">
      <span>{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </label>
  );

  if (!description) return control;
  return (
    <Tooltip>
      <TooltipTrigger render={control} />
      <TooltipContent>{description}</TooltipContent>
    </Tooltip>
  );
}
