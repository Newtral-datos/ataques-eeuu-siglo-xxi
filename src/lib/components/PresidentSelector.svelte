<script lang="ts">
  import { partyColors, shortPeriod, type President } from '$lib/data/presidents';

  interface Props {
    presidents: President[];
    selectedId: string;
  }

  let { presidents, selectedId = $bindable() }: Props = $props();

  /** Left/right arrows walk the mandates in chronological order. */
  function handleKeydown(event: KeyboardEvent, index: number) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = Math.max(0, Math.min(presidents.length - 1, index + step));
    selectedId = presidents[next].id;
    // closest('.row'), not parentElement: the button's parent is its .slot.
    const current = event.currentTarget as HTMLElement;
    current.closest('.row')?.children[next]?.querySelector('button')?.focus();
  }
</script>

<div class="selector">
  <h2 class="eyebrow">Mandato</h2>

  <div class="row" role="group" aria-label="Elige un mandato presidencial">
    {#each presidents as president, i (president.id)}
      {@const selected = selectedId === president.id}
      {@const colors = partyColors[president.party]}
      <div class="slot">
        <button
          class="card"
          class:selected
          style="--party: {colors.fill}; --party-text: {colors.text}"
          aria-pressed={selected}
          onclick={() => (selectedId = president.id)}
          onkeydown={(e) => handleKeydown(e, i)}
        >
          <img
            class="portrait"
            src={president.image}
            alt=""
            width="96"
            height="96"
            loading="lazy"
          />
          <span class="name">{president.shortName}</span>
          <span class="period">{shortPeriod(president.period)}</span>
        </button>
      </div>
    {/each}
  </div>
</div>

<style>
  .selector {
    margin-bottom: 1.75rem;
  }

  .eyebrow {
    font-family: var(--mono);
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--muted);
    margin: 0 0 0.6rem;
  }

  .row {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 1px;
    background: var(--rule);
    border-block: 1px solid var(--rule);
  }

  .slot {
    background: var(--paper);
  }

  .card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
    width: 100%;
    padding: 0.7rem 0.7rem 0.75rem;
    border: 0;
    /* The selected state is a thick party-coloured rule along the bottom. */
    border-bottom: 3px solid transparent;
    background: transparent;
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .card:hover {
    background: var(--paper-raised);
  }

  .portrait {
    width: 100%;
    /* height:auto is load-bearing: the width/height attributes are
       presentational hints that otherwise pin the image to 96px tall. */
    height: auto;
    aspect-ratio: 1;
    object-fit: cover;
    object-position: top center;
    /* Unselected portraits sit back; selecting brings the face forward. */
    filter: grayscale(1) contrast(1.05);
    opacity: 0.55;
    transition: filter 0.2s ease, opacity 0.2s ease;
  }

  .name {
    margin-top: 0.55rem;
    font-size: 0.88rem;
    font-weight: 650;
    letter-spacing: -0.012em;
    color: var(--ink);
  }

  .period {
    font-family: var(--mono);
    font-size: 0.66rem;
    letter-spacing: 0.02em;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
    /* "2025-actualidad" otherwise breaks at the hyphen and heightens the card. */
    white-space: nowrap;
  }

  .card:hover .portrait,
  .card.selected .portrait {
    filter: grayscale(0) contrast(1);
    opacity: 1;
  }

  .card.selected {
    background: var(--paper-raised);
    border-bottom-color: var(--party);
  }

  .card.selected .name {
    color: var(--party-text);
  }

  @media (max-width: 700px) {
    /*
     * The five mandates stay on one row: scrolling hid the current government
     * off the right edge, which is the card most readers are looking for. The
     * portrait absorbs the squeeze; the labels only shrink as far as "Trump II"
     * and "2025-hoy" can still be read.
     */
    .card {
      padding: 0.3rem 0.25rem 0.4rem;
      align-items: center;
      text-align: center;
    }

    .name {
      font-size: 0.68rem;
      margin-top: 0.3rem;
      letter-spacing: -0.02em;
    }

    .period {
      font-size: 0.52rem;
      letter-spacing: 0;
    }
  }

  @media (max-width: 360px) {
    .name {
      font-size: 0.62rem;
    }

    .period {
      font-size: 0.48rem;
    }
  }
</style>
