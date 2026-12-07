<script lang="ts">
  /**
   * Pixel snow (light mode, festive mode only): small squares and a few pixel
   * crosses drifting down over the whole height of the area. CSS only; hidden
   * unless html.festive (see app.css).
   */
  let { count = 14 }: { count?: number } = $props();
  let height = $state(80);
  // Deterministic spread, so the flakes do not jump between renders.
  const flakes = $derived(
    Array.from({ length: count }, (_, i) => ({
      left: (i * 37 + 11) % 100,
      // Every fourth flake is a small pixel cross; the others are 3 or 4 px squares.
      kind: i % 4 === 0 ? 'cross' : i % 3 === 0 ? 'big' : 'small',
      tone: i % 3,
      duration: 7 + ((i * 7) % 6),
      delay: -((i * 13) % 12),
      sway: i % 2 === 0 ? 8 : -8,
    })),
  );
</script>

<div class="festive-snow" aria-hidden="true" bind:clientHeight={height} style:--fall="{height + 10}px">
  {#each flakes as f, i (i)}
    <i
      class="{f.kind} t{f.tone}"
      style:left="{f.left}%"
      style:--sway="{f.sway}px"
      style:animation-duration="{f.duration}s"
      style:animation-delay="{f.delay}s"
    ></i>
  {/each}
</div>
