<script lang="ts">
  import { presidents, partyColors, shortPeriod } from '$lib/data/presidents';

  interface Props {
    selectedId: string;
  }

  let { selectedId = $bindable() }: Props = $props();

  // Chronological, not ranked: the order is the point — it reads as a sequence
  // of administrations, and the ranking is still legible from the bar lengths.
  const data = presidents.map((p) => ({
    id: p.id,
    name: p.shortName,
    period: shortPeriod(p.period),
    count: p.countries.length,
    colors: partyColors[p.party]
  }));

  const maxCount = Math.max(...data.map((d) => d.count));
</script>

<section class="chart">
  <h2 class="eyebrow">Países atacados por mandato</h2>

  <ol>
    {#each data as item (item.id)}
      {@const selected = selectedId === item.id}
      <li>
        <button
          class="bar-row"
          class:selected
          style="--party: {item.colors.fill}; --party-text: {item.colors.text}"
          aria-pressed={selected}
          onclick={() => (selectedId = item.id)}
        >
          <span class="label">
            <span class="name">{item.name}</span>
            <span class="period">{item.period}</span>
          </span>
          <span class="track">
            <span class="bar" style="width: {(item.count / maxCount) * 100}%"></span>
          </span>
          <span class="count">{item.count}</span>
        </button>
      </li>
    {/each}
  </ol>
</section>

<style>
  .chart {
    margin-top: 2.5rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--rule-strong);
  }

  .eyebrow {
    font-family: var(--mono);
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--muted);
    margin: 0 0 0.9rem;
  }

  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  li + li {
    border-top: 1px solid var(--rule);
  }

  .bar-row {
    display: grid;
    grid-template-columns: 7.5rem 1fr 2rem;
    align-items: center;
    gap: 0.9rem;
    width: 100%;
    padding: 0.55rem 0;
    border: 0;
    background: transparent;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .bar-row:hover .bar,
  .bar-row.selected .bar {
    opacity: 1;
  }

  .name {
    display: block;
    font-size: 0.88rem;
    font-weight: 650;
    letter-spacing: -0.012em;
  }

  .bar-row.selected .name {
    color: var(--party-text);
  }

  .period {
    display: block;
    font-family: var(--mono);
    font-size: 0.64rem;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
    /* "2025-actualidad" otherwise breaks at the hyphen and heightens the row. */
    white-space: nowrap;
  }

  .track {
    display: block;
    height: 0.65rem;
  }

  .bar {
    display: block;
    height: 100%;
    background: var(--party);
    opacity: 0.6;
    transition: opacity 0.15s ease, width 0.3s ease;
  }

  .count {
    font-family: var(--mono);
    font-size: 0.95rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    text-align: right;
    color: var(--muted);
  }

  .bar-row.selected .count {
    color: var(--party-text);
  }

  @media (max-width: 700px) {
    .bar-row {
      grid-template-columns: 5.5rem 1fr 1.6rem;
      gap: 0.6rem;
    }

    .name {
      font-size: 0.8rem;
    }

    .count {
      font-size: 0.85rem;
    }
  }
</style>
