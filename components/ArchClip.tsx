/** The pointed arch used to frame photos. Referenced from CSS as url(#arch). */
export default function ArchClip() {
  return (
    <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
      <clipPath id="arch" clipPathUnits="objectBoundingBox">
        <path d="M0 1V.23C0 .135 .1 .105 .22 .08C.36 .052 .455 .035 .5 0C.545 .035 .64 .052 .78 .08C.9 .105 1 .135 1 .23V1Z" />
      </clipPath>
    </svg>
  );
}
