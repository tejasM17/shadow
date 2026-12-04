const palette = [
  { name: "Ink", value: "#0B0D10", token: "--ink", dark: true },
  { name: "Dusk", value: "#1A1714", token: "--dusk", dark: true },
  { name: "Amber", value: "#F2A65A", token: "--amber" },
  { name: "Ember", value: "#E4572E", token: "--ember" },
  { name: "Smoke", value: "#8A93A6", token: "--smoke", dark: true },
  { name: "Paper", value: "#F4EFE6", token: "--paper" },
  { name: "Signal", value: "#3DDC97", token: "--signal" },
  { name: "Hairline", value: "8% white", token: "--line", line: true },
];

function TrainingLabel() {
  return (
    <div className="styleguide__banner" aria-label="Training simulation. No real emergency is occurring.">
      <span className="styleguide__banner-dot" aria-hidden="true" />
      TRAINING SIMULATION <span aria-hidden="true">/</span> no real emergency is occurring
    </div>
  );
}

function Styleguide() {
  return (
    <main className="styleguide">
      <div className="styleguide__inner">
        <TrainingLabel />
        <header className="styleguide__header">
          <div>
            <p className="styleguide__brand">SHADOW / ORDINARY DUSK</p>
            <h1>A quiet system for a difficult moment.</h1>
          </div>
          <p className="styleguide__intro">
            Warm office light, restrained glass, and clear type. The interface stays calm while the story unfolds.
          </p>
        </header>

        <section className="styleguide__section" aria-labelledby="palette-title">
          <h2 className="styleguide__section-heading" id="palette-title">Color system</h2>
          <div className="styleguide__swatches">
            {palette.map((color) => (
              <div
                className="styleguide__swatch"
                key={color.token}
                style={{
                  "--swatch": color.line ? "var(--line)" : `var(${color.token})`,
                  ...(color.dark ? { "--swatch-ink": "var(--paper)" } : {}),
                } as React.CSSProperties}
              >
                <span className="styleguide__swatch-name">{color.name}</span>
                <span className="styleguide__swatch-value">{color.value}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="styleguide__section" aria-labelledby="type-title">
          <h2 className="styleguide__section-heading" id="type-title">Typography</h2>
          <div className="styleguide__type-grid">
            <span className="styleguide__type-label">Display / Instrument Serif</span>
            <span className="styleguide__type-display">Nobody is coming to tell you what to do.</span>
            <span className="styleguide__type-label">Interface / Inter Tight</span>
            <span className="styleguide__type-ui">A familiar workday, a quiet room, and time to make a choice.</span>
            <span className="styleguide__type-label">Clock / JetBrains Mono</span>
            <span className="styleguide__type-code tabular-nums">16:47:12&nbsp;&nbsp; 02:41</span>
          </div>
        </section>

        <section className="styleguide__section" aria-labelledby="components-title">
          <h2 className="styleguide__section-heading" id="components-title">Surfaces and actions</h2>
          <div className="styleguide__samples">
            <article className="styleguide__panel">
              <h3>Look around</h3>
              <p>Glass panels keep the scene visible and the information easy to read.</p>
            </article>
            <div className="styleguide__panel styleguide__buttons" aria-label="Button examples">
              <button className="styleguide__button" type="button">Begin shift</button>
              <button className="styleguide__button styleguide__button--outline" type="button">Review details</button>
              <button className="styleguide__button styleguide__button--quiet" type="button">Quiet action</button>
            </div>
          </div>
        </section>

        <footer className="styleguide__footer">
          SHADOW · DISASTER READY SIMULATOR · DESIGN SYSTEM PREVIEW
        </footer>
      </div>
    </main>
  );
}

function Workspace() {
  return (
    <main className="styleguide">
      <div className="styleguide__inner">
        <TrainingLabel />
        <header className="styleguide__header">
          <div>
            <p className="styleguide__brand">SHADOW / DISASTER READY SIMULATOR</p>
            <h1>Project workspace ready.</h1>
          </div>
          <p className="styleguide__intro">The Ordinary Dusk design system is in place for the simulation.</p>
        </header>
      </div>
    </main>
  );
}

export default function App() {
  const isStyleguide = import.meta.env.DEV && new URLSearchParams(window.location.search).has("styleguide");
  return isStyleguide ? <Styleguide /> : <Workspace />;
}
