<script lang="ts">
  import PresidentSelector from '$lib/components/PresidentSelector.svelte';
  import WorldMap from '$lib/components/WorldMap.svelte';
  import BarChart from '$lib/components/BarChart.svelte';
  import {
    presidents,
    partyColors,
    allCountries,
    shortPeriod,
    abbr,
    operationsFor,
    operationCount
  } from '$lib/data/presidents';

  /** A mandate is always selected; the page opens on the one in office. */
  let selectedId = $state('trump2');
  let hovered = $state<string | null>(null);

  const selected = $derived(presidents.find((p) => p.id === selectedId) ?? presidents[0]);

  /** Most-struck countries first, which is the order allCountries already holds. */
  const shown = $derived(allCountries.filter((c) => selected.countries.includes(c)));
  const accent = $derived(partyColors[selected.party].fill);
  const accentText = $derived(partyColors[selected.party].text);

  const countLabel = $derived.by(() => {
    const n = shown.length;
    const ops = operationCount(selected.id);
    return `${n} ${n === 1 ? 'país' : 'países'} · ${ops} ${ops === 1 ? 'operación' : 'operaciones'}`;
  });

  /** Bound to the map so its tooltip lists the selected mandate's operations. */
  const opsFor = $derived((country: string) => operationsFor(selected.id, country));
  const periodLabel = $derived(selected.period);
</script>

<svelte:head>
  <title>Qué países ha atacado cada gobierno de EE.UU. en el siglo XXI</title>
  <meta
    name="description"
    content="Mapa interactivo de los países atacados por cada administración estadounidense desde 2001, mandato por mandato."
  />
  <meta name="theme-color" content="#ffffff" />
</svelte:head>

<main>
  <header>
    <h1>Qué países ha atacado cada gobierno de EE.UU. en el siglo XXI</h1>
  </header>

  <PresidentSelector {presidents} bind:selectedId />

  <WorldMap
    highlighted={shown}
    bind:hovered
    {accent}
    {accentText}
    {countLabel}
    {periodLabel}
    operationsFor={opsFor}
  />

  <section class="roster" style="--accent-text: {accentText}">
    <h2 class="eyebrow">
      <!-- The period disambiguates: two of the five mandates are Donald Trump. -->
      Atacados por {selected.name} · {shortPeriod(selected.period)}
    </h2>
    <ul class="entries">
      {#each shown as country (country)}
        <li>
          <!-- Hovering mirrors the map highlight; the content is all plain text,
               so nothing here depends on the pointer. -->
          <div
            class="entry"
            class:active={hovered === country}
            role="group"
            aria-label={country}
            onpointerenter={() => (hovered = country)}
            onpointerleave={() => hovered === country && (hovered = null)}
          >
            <p class="head">
              <span class="code">{abbr(country)}</span>
              <span class="place">{country}</span>
            </p>
            <ul class="ops">
              {#each operationsFor(selected.id, country) as op (op.years + op.operation)}
                <li><span class="years">{op.years}</span> {op.operation}</li>
              {/each}
            </ul>
          </div>
        </li>
      {/each}
    </ul>
  </section>

  <BarChart bind:selectedId />

  <footer>
    <p>
      Cada país se cuenta una sola vez por mandato, con independencia del número de
      operaciones. Los mandatos de Donald Trump se contabilizan por separado.
    </p>
  </footer>
</main>

<style>
  main {
    max-width: var(--measure);
    margin: 0 auto;
    padding: clamp(1.75rem, 6vw, 3.5rem) var(--gutter) 3rem;
  }

  header {
    margin-bottom: 2rem;
  }

  h1 {
    /* The one place the page raises its voice. Measured against the full width
       of the visualisation, not a narrow column, so no max-width and no
       text-wrap:balance — balancing would pull the lines back in. */
    font-size: clamp(1.45rem, 3.4vw, 2.2rem);
    /* Tracking and leading ease off as the size drops: -0.035em is a setting
       for display sizes and turns cramped at 2rem. */
    line-height: 1.12;
    letter-spacing: -0.022em;
    font-weight: 700;
    margin: 0;
  }

  .eyebrow {
    font-family: var(--mono);
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--muted);
    margin: 0 0 0.75rem;
  }

  .roster {
    margin-top: 1.75rem;
  }

  .entries {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  }

  .entry {
    height: 100%;
    padding: 0.55rem 0.7rem 0.65rem;
    /* Hairlines as an overlapping outer shadow rather than a 1px grid gap:
       neighbours share one line, and a half-empty last row leaves paper
       behind instead of a stray grey cell. */
    box-shadow: 0 0 0 1px var(--rule);
    background: var(--paper);
    transition: background 0.15s ease;
  }

  .entry.active {
    background: var(--ink);
  }

  .head {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    margin: 0 0 0.35rem;
  }

  .code {
    font-family: var(--mono);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    color: var(--accent-text);
    flex: 0 0 2.2rem;
  }

  .entry.active .code {
    color: var(--phosphor);
  }

  .place {
    font-size: 0.85rem;
    font-weight: 650;
    letter-spacing: -0.01em;
  }

  .entry.active .place {
    color: #fff;
  }

  .ops {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.2rem;
  }

  .ops li {
    font-size: 0.78rem;
    line-height: 1.35;
    color: var(--ink);
  }

  .entry.active .ops li {
    color: #e8ebe9;
  }

  /* The year is the apparatus, the operation is the content. */
  .years {
    font-family: var(--mono);
    font-size: 0.72rem;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .entry.active .years {
    color: var(--phosphor);
  }

  footer {
    margin-top: 2.5rem;
    padding-top: 1rem;
    border-top: 1px solid var(--rule);
  }

  footer p {
    margin: 0;
    font-size: 0.78rem;
    line-height: 1.5;
    color: var(--muted);
  }

  @media (max-width: 700px) {
    .entries {
      grid-template-columns: 1fr;
    }

    .place {
      font-size: 0.82rem;
    }
  }
</style>
