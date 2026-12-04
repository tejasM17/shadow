export function PASpeaker({ calm }: { calm: boolean }) {
  return <div className="pa-speaker" aria-label="Public address speaker"><span>◉</span><i /><i /><i />{calm && <span className="sr-only">Public address announcement</span>}</div>;
}
