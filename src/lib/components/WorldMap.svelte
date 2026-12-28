<script lang="ts">
  import { base } from '$app/paths';
  import * as d3 from 'd3';
  import * as topojson from 'topojson-client';
  import { countries, englishName, abbr, type Operation } from '$lib/data/presidents';

  interface Props {
    /** Spanish country names to light up. */
    highlighted: string[];
    /** Spanish country name under the cursor, shared with the list below. */
    hovered?: string | null;
    /** Fill for struck countries on the map. */
    accent: string;
    /** Darkened variant of the accent, for the caption text. */
    accentText: string;
    /** Left-hand readout, e.g. "8 países". */
    countLabel: string;
    /** Right-hand readout, e.g. "2025-actualidad". */
    periodLabel: string;
    /** Operations of the selected mandate in a given country, for the tooltip. */
    operationsFor: (country: string) => Operation[];
  }

  let {
    highlighted,
    hovered = $bindable(null),
    accent,
    accentText,
    countLabel,
    periodLabel,
    operationsFor
  }: Props = $props();

  const WIDTH = 960;

  // Frame the globe between 83°N and 58°S: drops Antarctica, which is dead
  // space here, and gives the inhabited world the full height of the panel.
  const projection = d3.geoNaturalEarth1().rotate([-12, 0]);
  projection.fitWidth(WIDTH, { type: 'Sphere' });
  {
    const [tx, ty] = projection.translate();
    projection.translate([tx, ty - projection([0, 83])![1]]);
  }
  const HEIGHT = Math.round(projection([0, -58])![1]);

  const path = d3.geoPath(projection);
  const graticule = d3.geoGraticule().step([20, 20]);

  /** English name -> Spanish name, for going from geometry back to our data. */
  const spanishByEnglish = new Map(
    Object.entries(countries).map(([es, info]) => [info.en, es])
  );

  type Feature = d3.GeoPermissibleObjects & { properties: { name: string } };

  let features = $state<Feature[]>([]);
  let bordersPath = $state('');
  let loadError = $state(false);

  /**
   * Below this width the 960-unit viewBox is scaled down so far that a 10.5px
   * code would render under 9px, so the codes come off and the dots carry it.
   */
  let compact = $state(false);

  $effect(() => {
    const mq = window.matchMedia('(max-width: 820px)');
    const sync = () => (compact = mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  });

  /**
   * Dots are sized in viewBox units, so they shrink with the panel. Without
   * this, Yibuti and Cuba are a pixel wide on a phone.
   */
  const dotR = $derived(compact ? 7 : 2.6);

  /**
   * Tap target radius, in viewBox units. 24 renders about 20px across on a
   * phone — short of the 44px ideal, but the limit is the map itself: at 48
   * units the discs for Yibuti and Somalia would overlap and the reader would
   * hit the wrong one. The list under the map is the precise route.
   */
  const HIT_R = 24;

  $effect(() => {
    let cancelled = false;
    fetch(`${base}/world.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`world.json: ${r.status}`);
        return r.json();
      })
      .then((topo) => {
        if (cancelled) return;
        const collection = topojson.feature(topo, topo.objects.countries) as unknown as {
          features: Feature[];
        };
        features = collection.features;
        bordersPath =
          path(topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b)) ?? '';
      })
      .catch(() => {
        if (!cancelled) loadError = true;
      });
    return () => {
      cancelled = true;
    };
  });

  const highlightedEnglish = $derived(new Set(highlighted.map(englishName)));

  let svgEl = $state<SVGSVGElement | null>(null);
  let transform = $state<d3.ZoomTransform>(d3.zoomIdentity);
  let zoomBehavior = $state<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const MAX_ZOOM = 12;
  const zoomed = $derived(transform.k > 1.001);

  /**
   * The viewBox is the window, not the map. On a phone a world map 960 units
   * wide is only 418 tall, which renders about 170px — unreadable. A taller
   * window plus the auto-fit below gives the struck region real estate.
   */
  const vbH = $derived(compact ? 620 : HEIGHT);

  $effect(() => {
    if (!svgEl) return;
    const viewportH = vbH;
    const behaviour = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, MAX_ZOOM])
      // Both extents are in viewBox units, so panning can never leave the map.
      .extent([
        [0, 0],
        [WIDTH, viewportH]
      ])
      .translateExtent([
        [0, 0],
        [WIDTH, HEIGHT]
      ])
      /*
       * The graphic is embedded in an iframe, where the page behind it is what
       * scrolls. Swallowing a plain wheel or a one-finger drag would trap the
       * reader, so zoom needs an explicit gesture: ctrl/cmd + wheel (which is
       * also what a trackpad pinch sends), two fingers, or the buttons.
       */
      .filter((event: any) => {
        if (event.type === 'wheel') return event.ctrlKey || event.metaKey;
        if (event.touches) return event.touches.length >= 2;
        return !event.button;
      })
      .on('zoom', (event) => {
        transform = event.transform;
      });

    zoomBehavior = behaviour;
    const selection = d3.select(svgEl);
    selection.call(behaviour);

    return () => {
      selection.on('.zoom', null);
      zoomBehavior = null;
    };
  });

  /**
   * On a phone the default view is the struck region, not the whole globe:
   * re-fitted whenever the mandate changes, and left alone afterwards so a
   * reader's own zoom survives. "Todo" still returns to the full map.
   */
  let lastFit = '';
  $effect(() => {
    const key = `${compact}|${highlighted.join(',')}`;
    if (!svgEl || !zoomBehavior || !features.length) return;
    if (key === lastFit) return;
    lastFit = key;

    if (!compact) return;

    const subset = features.filter((f) => highlightedEnglish.has(f.properties.name));
    if (!subset.length) return;
    const [[x0, y0], [x1, y1]] = path.bounds({
      type: 'FeatureCollection',
      features: subset
    } as any);
    const bw = x1 - x0;
    const bh = y1 - y0;
    if (!(bw > 0 && bh > 0)) return;

    const PAD = 1.25;
    const k = Math.max(1, Math.min(MAX_ZOOM, WIDTH / (bw * PAD), vbH / (bh * PAD)));
    const fitted = d3.zoomIdentity
      .translate(WIDTH / 2, vbH / 2)
      .scale(k)
      .translate(-(x0 + x1) / 2, -(y0 + y1) / 2);

    d3.select(svgEl).call(zoomBehavior.transform, fitted);
  });

  /**
   * One finger scrolls the page rather than the map, which is deliberate but
   * silent: a reader who tries to drag just sees nothing happen. This says why.
   *
   * Only for gestures that are more horizontal than vertical — a vertical swipe
   * is someone scrolling past the graphic, and nagging them every time would be
   * worse than the problem it solves.
   */
  let hint = $state(false);
  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let dragStart: { x: number; y: number } | null = null;

  function onTouchStart(event: TouchEvent) {
    dragStart =
      event.touches.length === 1
        ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
        : null;
  }

  function onTouchMove(event: TouchEvent) {
    if (!compact || !dragStart || event.touches.length !== 1) return;
    const dx = event.touches[0].clientX - dragStart.x;
    const dy = event.touches[0].clientY - dragStart.y;
    if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(dy)) return;

    dragStart = null; // one hint per gesture, not one per frame
    hint = true;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => (hint = false), 1900);
  }

  function onTouchEnd() {
    dragStart = null;
  }

  $effect(() => () => clearTimeout(hintTimer));

  function animate() {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return d3.select(svgEl!).transition().duration(still ? 0 : 260);
  }

  function zoomBy(factor: number) {
    if (!svgEl || !zoomBehavior) return;
    animate().call(zoomBehavior.scaleBy, factor);
  }

  function resetZoom() {
    if (!svgEl || !zoomBehavior) return;
    animate().call(zoomBehavior.transform, d3.zoomIdentity);
  }

  /**
   * Struck countries get a dot plus their ISO code, because at panel scale
   * Yibuti and Kenia are a few pixels of fill and nothing else. Labels are
   * nudged apart vertically and keep a leader line back to their dot.
   */
  /** Centroids in map units — independent of the zoom. */
  const centroids = $derived.by(() => {
    if (!features.length) return [];
    return highlighted
      .map((country) => {
        const en = englishName(country);
        const feature = features.find((f) => f.properties.name === en);
        if (!feature) return null;
        const [cx, cy] = projection(d3.geoCentroid(feature as any))!;
        return { country, code: abbr(country), cx, cy };
      })
      .filter((d): d is NonNullable<typeof d> => d !== null);
  });

  /**
   * Tags live outside the zoomed group so the codes and dots keep one size at
   * every zoom level. Their positions are the centroids pushed through the
   * current transform, off-screen ones dropped, and the rest nudged apart.
   */
  const tags = $derived.by(() => {
    const placed: { country: string; code: string; cx: number; cy: number; ly: number }[] = [];
    const visible = centroids
      .map((c) => ({ ...c, cx: transform.applyX(c.cx), cy: transform.applyY(c.cy) }))
      .filter((c) => c.cx > -10 && c.cx < WIDTH + 10 && c.cy > -10 && c.cy < vbH + 10)
      .sort((a, b) => a.cy - b.cy);

    const GAP = 13;
    const COLUMN = 54;
    for (const item of visible) {
      let ly = item.cy;
      for (let i = 0; i < 40; i++) {
        const clash = placed.some(
          (p) => Math.abs(p.cx - item.cx) < COLUMN && Math.abs(p.ly - ly) < GAP
        );
        if (!clash) break;
        ly += 3;
      }
      placed.push({ ...item, ly });
    }
    return placed;
  });

  const hoveredTag = $derived(tags.find((t) => t.country === hovered) ?? null);

  /**
   * The tooltip can run to six operations, so it is placed rather than simply
   * offset: it flips below the dot in the top half of the map, and its centre
   * is kept away from the edges so long names stay inside the sheet.
   */
  const tipPos = $derived.by(() => {
    if (!hoveredTag) return null;
    const xPct = (hoveredTag.cx / WIDTH) * 100;
    const yPct = (hoveredTag.cy / vbH) * 100;
    const below = hoveredTag.cy < vbH / 2;
    return {
      left: Math.min(Math.max(xPct, 16), 84),
      top: yPct,
      shift: below ? '14px' : 'calc(-100% - 14px)'
    };
  });

  function fillFor(name: string) {
    if (!highlightedEnglish.has(name)) return 'var(--map-land)';
    // On a light map the hover state has to go darker, not brighter.
    return spanishByEnglish.get(name) === hovered ? 'var(--ink)' : accent;
  }
</script>

<figure class="panel" style="--accent: {accent}; --accent-text: {accentText}">
  <div class="sheet">
    {#if loadError}
      <p class="fallback">No se ha podido cargar el mapa. Los países están listados debajo.</p>
    {:else}
      <!-- Decorative: the country list under the map is the accessible version. -->
      <svg
        bind:this={svgEl}
        viewBox="0 0 {WIDTH} {vbH}"
        preserveAspectRatio="xMidYMid meet"
        class:zoomed
        aria-hidden="true"
        onpointerdown={() => compact && (hovered = null)}
        ontouchstart={onTouchStart}
        ontouchmove={onTouchMove}
        ontouchend={onTouchEnd}
        ontouchcancel={onTouchEnd}
      >
        <g transform="translate({transform.x},{transform.y}) scale({transform.k})">
          <g class="graticule">
            <path d={path(graticule()) ?? ''} />
          </g>

          <g class="land">
            {#each features as feature (feature.properties.name)}
              {@const es = spanishByEnglish.get(feature.properties.name)}
              {@const struck = highlightedEnglish.has(feature.properties.name)}
              <path
                d={path(feature) ?? ''}
                fill={fillFor(feature.properties.name)}
                class:struck
                role="img"
                aria-label={es ?? feature.properties.name}
                onpointerenter={() => struck && es && (hovered = es)}
                onpointerleave={() => struck && es === hovered && (hovered = null)}
              />
            {/each}
          </g>

          <path class="borders" d={bordersPath} />
        </g>

        <g class="tags">
          {#each tags as tag (tag.country)}
            {@const active = tag.country === hovered}
            {#if Math.abs(tag.ly - tag.cy) > 2}
              <line
                class="leader"
                x1={tag.cx + 3}
                y1={tag.cy}
                x2={tag.cx + 8}
                y2={tag.ly}
                class:active
              />
            {/if}
            <circle
              class="dot"
              cx={tag.cx}
              cy={tag.cy}
              r={active ? dotR * 1.5 : dotR}
              class:active
            />
            {#if compact}
              <!-- Yibuti is three pixels of fill on a phone; the tap target is
                   this invisible disc, not the country. -->
              <circle
                class="hit"
                cx={tag.cx}
                cy={tag.cy}
                r={HIT_R}
                role="img"
                aria-label={tag.country}
                onpointerdown={(e) => {
                  e.stopPropagation();
                  hovered = hovered === tag.country ? null : tag.country;
                }}
              />
            {:else}
              <text class="code" x={tag.cx + 11} y={tag.ly} class:active>{tag.code}</text>
            {/if}
          {/each}
        </g>
      </svg>

      {#if hoveredTag && tipPos}
        <div
          class="tip"
          class:pinned={compact}
          style={compact
            ? ''
            : `left: ${tipPos.left}%; top: ${tipPos.top}%; --shift: ${tipPos.shift}`}
          aria-hidden="true"
        >
          <p class="tip-country">{hoveredTag.country}</p>
          <ul>
            {#each operationsFor(hoveredTag.country) as op (op.years + op.operation)}
              <li><span class="tip-years">{op.years}</span> – {op.operation}</li>
            {/each}
          </ul>
        </div>
      {/if}

      {#if hint}
        <p class="hint" aria-hidden="true">Arrastra con dos dedos</p>
      {/if}

      <div class="zoom-controls">
        <button type="button" onclick={() => zoomBy(1.6)} aria-label="Acercar el mapa">+</button>
        <button
          type="button"
          onclick={() => zoomBy(1 / 1.6)}
          disabled={!zoomed}
          aria-label="Alejar el mapa">−</button
        >
        <button type="button" onclick={resetZoom} disabled={!zoomed} aria-label="Ver el mapa entero"
          >Todo</button
        >
      </div>
    {/if}
  </div>

  <figcaption>
    <span class="count">{countLabel}</span>
    <span class="period">{periodLabel}</span>
  </figcaption>
</figure>

<style>
  .panel {
    margin: 0;
  }

  .sheet {
    position: relative;
    background: var(--map-paper);
    /* The map is the same white as the page, so hairlines top and bottom do
       the framing — the same device the mandate row uses. */
    border-block: 1px solid var(--rule);
    overflow: hidden;
  }

  svg {
    display: block;
    width: 100%;
    height: auto;
    /* Leaves vertical scrolling to the page (the graphic is iframed) while
       still letting a two-finger pinch reach the zoom handler. */
    touch-action: pan-y;
  }

  svg.zoomed {
    cursor: grab;
  }

  svg.zoomed:active {
    cursor: grabbing;
  }

  .zoom-controls {
    position: absolute;
    right: 0.6rem;
    bottom: 0.6rem;
    display: flex;
    gap: 1px;
    background: var(--rule);
    box-shadow: 0 0 0 1px var(--rule);
  }

  .zoom-controls button {
    min-width: 1.9rem;
    height: 1.9rem;
    padding: 0 0.4rem;
    border: 0;
    background: var(--paper);
    color: var(--ink);
    font-family: var(--mono);
    font-size: 0.82rem;
    line-height: 1;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .zoom-controls button:hover:not(:disabled) {
    background: var(--ink);
    color: var(--map-paper);
  }

  .zoom-controls button:disabled {
    color: var(--map-dim);
    cursor: default;
  }

  /*
   * Stroke widths are declared in rendered pixels, not viewBox units: the sheet
   * scales from 1040px down to 360px, and scaled strokes vanish at the bottom
   * of that range.
   */
  svg :global(path),
  svg :global(circle),
  svg :global(line) {
    vector-effect: non-scaling-stroke;
  }

  .graticule path {
    fill: none;
    stroke: var(--ink);
    stroke-width: 0.5px;
    opacity: 0.07;
  }

  .land path {
    stroke: var(--map-edge);
    stroke-width: 0.5px;
    transition: fill 0.18s ease;
  }

  .land path.struck {
    cursor: pointer;
    /* Struck countries are outlined in the sheet colour, which separates
       neighbours like Irak and Siria without adding a second hue. */
    stroke: var(--map-paper);
    stroke-width: 0.75px;
  }

  .borders {
    fill: none;
    stroke: var(--map-edge);
    stroke-width: 0.5px;
    pointer-events: none;
  }

  .tags {
    pointer-events: none;
  }

  .hit {
    fill: transparent;
    pointer-events: all;
    cursor: pointer;
  }

  /*
   * Same colour as the fill, so on Irán or Libia the dot vanishes into the
   * country and only does visible work where there is nothing to see: Yibuti,
   * Cuba, Siria. An outline here would read as a hole punched in the shape.
   */
  .dot {
    fill: var(--accent);
    stroke: none;
    transition: r 0.15s ease;
  }

  .dot.active {
    fill: var(--ink);
  }

  .leader {
    stroke: var(--map-dim);
    stroke-width: 0.8px;
  }

  .leader.active {
    stroke: var(--ink);
  }

  .code {
    fill: var(--ink);
    font-family: var(--mono);
    font-size: 10.5px;
    font-weight: 500;
    letter-spacing: 0.06em;
    dominant-baseline: middle;
    /* Halo in the sheet colour so codes stay legible over land and ocean. */
    paint-order: stroke;
    stroke: var(--map-paper);
    stroke-width: 3px;
    stroke-linejoin: round;
  }

  .code.active {
    fill: var(--ink);
    font-weight: 700;
  }

  .tip {
    position: absolute;
    transform: translate(-50%, var(--shift));
    width: max-content;
    max-width: min(24rem, 70%);
    background: var(--ink);
    color: #f1f4f2;
    padding: 0.5rem 0.7rem 0.6rem;
    pointer-events: none;
    z-index: 2;
  }

  .tip-country {
    margin: 0 0 0.3rem;
    font-size: 0.86rem;
    font-weight: 650;
    letter-spacing: -0.01em;
    color: #fff;
  }

  .tip ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.15rem;
  }

  .tip li {
    font-size: 0.78rem;
    line-height: 1.35;
  }

  /* The year is the apparatus, the operation is the content. */
  .tip-years {
    font-family: var(--mono);
    font-size: 0.72rem;
    color: var(--phosphor);
    font-variant-numeric: tabular-nums;
  }

  .hint {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    margin: 0;
    padding: 0.5rem 0.9rem;
    background: var(--ink);
    color: #f1f4f2;
    font-size: 0.82rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    white-space: nowrap;
    pointer-events: none;
    z-index: 3;
    animation: hint-in 0.18s ease-out;
  }

  @keyframes hint-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .fallback {
    color: var(--muted);
    font-family: var(--mono);
    font-size: 0.8rem;
    text-align: center;
    margin: 0;
    padding: 4rem 1.5rem;
  }

  figcaption {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
    padding-top: 0.5rem;
    font-family: var(--mono);
    font-size: 0.74rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .count {
    color: var(--accent-text);
    font-weight: 600;
  }

  .period {
    color: var(--muted);
  }

  /*
   * On a phone the tooltip is a panel at the foot of the map instead of a box
   * floating beside a three-pixel country: there is no room to place it well,
   * and anchoring it means it never lands half off the edge.
   */
  .tip.pinned {
    left: 0.5rem;
    right: 0.5rem;
    bottom: 0.5rem;
    top: auto;
    transform: none;
    width: auto;
    max-width: none;
    box-shadow: 0 2px 10px rgb(14 18 17 / 0.18);
  }

  @media (max-width: 700px) {
    /* Full-bleed: the map is the one element allowed to touch the edges. */
    .sheet {
      margin-inline: calc(var(--gutter) * -1);
    }

    /* Out of the way of the pinned tooltip. */
    .zoom-controls {
      top: 0.5rem;
      right: 0.5rem;
      bottom: auto;
    }

    .zoom-controls button {
      min-width: 2.2rem;
      height: 2.2rem;
    }

    figcaption {
      font-size: 0.68rem;
      letter-spacing: 0.06em;
    }
  }
</style>
