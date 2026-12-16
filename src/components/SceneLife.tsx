// The moving parts of Bella's three painted backdrops (v3.14.0. Bella on 16 Dec:
// "snow falling and waves rippling. especially the snow in the snow globes").
// Each layer sits in a box the exact shape of the painting so the snow stays
// inside the glass and the ripples stay on the water at every screen size.
// Only transforms move. Reduce Motion takes the snow away and holds the sea still.
const Snow = () => (
  <>
    <i className="fall fall-far" />
    <i className="fall fall-mid" />
    <i className="fall fall-near" />
  </>
);

export function SceneLife({ kind }: { kind: "snow" | "globe" | "beach" }) {
  return (
    <div className="scene-life" data-scene-life={kind}>
      {kind === "snow" && <Snow />}
      {kind === "globe" && (
        <div className="globe-glass">
          <Snow />
        </div>
      )}
      {kind === "beach" && (
        <>
          <i className="sea sea-wave" />
          <i className="sea sea-shore" />
          <i className="sea-glint" />
        </>
      )}
    </div>
  );
}
