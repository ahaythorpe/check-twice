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

const LIGHTS: Record<"snow" | "globe" | "beach" | "world", [number, number, number][]> = {
  snow: [[218, 1292, 210], [95, 1296, 90], [792, 988, 230], [710, 1302, 110], [888, 1370, 110], [855, 1210, 100]],
  globe: [[300, 1092, 150], [455, 1104, 80], [497, 1018, 70], [648, 928, 150], [778, 1033, 90], [612, 1104, 80], [60, 1345, 230], [890, 1375, 170]],
  beach: [[238, 1012, 200], [195, 1138, 80], [298, 1140, 80], [338, 1242, 80], [243, 1192, 80]],
  world: [],
};

export function SceneLife({ kind }: { kind: "snow" | "globe" | "beach" | "world" }) {
  return (
    <div className="scene-life" data-scene-life={kind}>
      {(kind === "snow" || kind === "world") && <Snow />}
      {LIGHTS[kind].map(([x, y, size], i) => (
        // Lit windows and tree stars breathe. Places are in the painting's own 941 by 1672 units.
        <i key={i} className={`lit lit-${i % 3}`} style={{ left: `${(x / 941) * 100}%`, top: `${(y / 1672) * 100}%`, width: `${(size / 941) * 100}%` }} />
      ))}
      {kind === "globe" && (
        <>
          <div className="globe-glass">
            <Snow />
          </div>
          {/* the little Snow globe on the shelf. wide screens only */}
          <div className="globe-glass globe-mini">
            <Snow />
          </div>
        </>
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
