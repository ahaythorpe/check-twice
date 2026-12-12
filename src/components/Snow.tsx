// Slow falling snow behind the page. CSS only (see .snow in globals.css):
// no JavaScript, never blocks a tap, hidden for people who prefer reduced motion.
export function Snow() {
  return (
    <div aria-hidden className="snow">
      <span className="snow-near" />
      <span className="snow-far" />
    </div>
  );
}
