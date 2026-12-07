<script lang="ts">
  /**
   * Winterrit decoration for light mode: a thin layer of pixel snow at the
   * bottom of a panel with a small pixel snowman on it, where the snow falls.
   * Hidden unless html.festive is set (see app.css).
   */
  // k = hat/eyes/buttons, w = snow, o = edge, n = carrot, r = scarf, b = twig arms.
  const ROWS = [
    '......kkkk......',
    '......kkkk......',
    '.....kkkkkk.....',
    '.....owwwwo.....',
    '....owkwwkwo....',
    '....owwwwnnn....',
    '....owwwwwwo....',
    '.....rrrrrr.....',
    '.b..owwwwrrwo..b',
    '..bowwwwwrwwwob.',
    '...owwwkwwwwwo..',
    '...owwwwwwwwwo..',
    '...owwwkwwwwwo..',
    '...owwwwwwwwwo..',
    '....owwwwwwwo...',
    '.....ooooooo....',
  ];
  const pixels = ROWS.flatMap((row, y) =>
    [...row].flatMap((c, x) => (c === '.' ? [] : [{ x, y, c }])),
  );
</script>

<div class="festive-ground" aria-hidden="true">
  <svg class="snowman" viewBox="0 0 16 16" shape-rendering="crispEdges">
    {#each pixels as p, i (i)}<rect class={p.c} x={p.x} y={p.y} width="1" height="1" />{/each}
  </svg>
</div>
