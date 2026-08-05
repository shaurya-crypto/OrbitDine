"use client";

export function CustomCursor() {
  return (
    <style>{`
@media (pointer: fine) {
  *,
  *::before,
  *::after {
    cursor: url("/cursor/default.svg") 12 12, auto !important;
  }
  a,
  button,
  input[type="submit"],
  input[type="button"],
  input[type="reset"],
  [role="button"],
  .cursor-pointer {
    cursor: url("/cursor/grab.svg") 18 18, pointer !important;
  }
  [draggable="true"],
  .draggable {
    cursor: url("/cursor/grab.svg") 18 18, grab !important;
  }
  [draggable="true"]:active,
  .draggable:active,
  .grabbing {
    cursor: url("/cursor/grabbing.svg") 18 18, grabbing !important;
  }
}
`}</style>
  );
}
