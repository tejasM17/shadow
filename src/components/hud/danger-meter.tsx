import { useA11yStore } from "../../store/a11y-store";
import { danger, dangerLabel } from "../../sim/danger";

export function DangerMeter({ simTimeMs }: { simTimeMs: number }) {
  const calm = useA11yStore((state) => state.calmMode);
  const sampledTime = calm ? Math.floor(simTimeMs / 1000) * 1000 : simTimeMs;
  const value = danger(sampledTime);
  return (
    <aside className={`danger-meter${value >= 85 && !calm ? " danger-meter--critical" : ""}`} aria-label="Building danger">
      <p className="danger-meter__title">DANGER</p>
      <div className="danger-meter__capsule" role="meter" aria-label="Building danger level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} aria-valuetext={`${Math.round(value)} percent, ${dangerLabel(value)}`}>
        <div className="danger-meter__fill" style={{ height: `${value}%` }} />
        <span className="danger-meter__texture" aria-hidden="true" />
        <span className="danger-meter__value">{Math.round(value)}%</span>
      </div>
      <p className="danger-meter__label">{dangerLabel(value)}</p>
    </aside>
  );
}
