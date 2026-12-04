export function TowerIllustration() {
  return (
    <svg className="tower-art" viewBox="0 0 520 560" role="img" aria-labelledby="tower-title tower-desc">
      <title id="tower-title">Tower Meridian at dusk</title>
      <desc id="tower-desc">A quiet office tower stands against the last warm light of evening.</desc>
      <defs>
        <linearGradient id="sky" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="var(--amber)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--ink)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="building" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="var(--smoke)" stopOpacity=".33" />
          <stop offset="1" stopColor="var(--dusk)" />
        </linearGradient>
      </defs>
      <circle cx="310" cy="195" r="174" fill="url(#sky)" />
      <path d="M36 492 91 406h53l42-67h58l61-98h44l40-76h36v327Z" fill="var(--dusk)" opacity=".72" />
      <path d="M129 491V156l33-31h154v366Z" fill="url(#building)" stroke="var(--paper)" strokeOpacity=".22" />
      <path d="M162 125h154v32H162z" fill="var(--paper)" fillOpacity=".12" />
      <path d="M140 178h176M140 220h176M140 262h176M140 304h176M140 346h176M140 388h176M140 430h176" stroke="var(--paper)" strokeOpacity=".12" />
      <path d="M173 176v278m42-278v278m42-278v278m42-278v278" stroke="var(--paper)" strokeOpacity=".12" />
      <path d="M183 189h18v18h-18zm42 0h18v18h-18zm42 0h18v18h-18zm-84 42h18v18h-18zm42 0h18v18h-18zm42 0h18v18h-18zm-84 84h18v18h-18zm42 0h18v18h-18zm42 0h18v18h-18zm-84 84h18v18h-18zm42 0h18v18h-18zm42 0h18v18h-18z" fill="var(--amber)" fillOpacity=".72" />
      <path d="M119 492h260" stroke="var(--paper)" strokeOpacity=".35" />
      <text x="135" y="521" fill="var(--smoke)" fontFamily="var(--font-mono)" fontSize="11" letterSpacing="2">TOWER MERIDIAN · FLOOR 14</text>
    </svg>
  );
}
