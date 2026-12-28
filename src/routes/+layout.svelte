<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
	import { reportHeightToParent } from '$lib/embed';

	let { children } = $props();

	/** Tells the embedding page how tall this graphic currently is. */
	$effect(() => reportHeightToParent());
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}

<style>
	:global(:root) {
		/* Surfaces: white throughout, so the only tones on the page are the
		   hairlines, the grey landmasses and the party colours. */
		--paper: #ffffff;
		--paper-raised: #f2f4f1;
		--ink: #0e1211;
		--muted: #6a706c;
		--rule: #d7dbd6;
		--rule-strong: #0e1211;

		/* The map shares the page's white; its ocean is the paper itself, so the
		   frame comes from a hairline rule rather than a change of tone. */
		--map-paper: #ffffff;
		--map-land: #e0e3de;
		--map-edge: #c4c9c3;
		--map-dim: #8d938c;

		/* Apparatus accent: retícula, códigos, foco. Never a data colour. */
		--phosphor: #01f3b3;
		--phosphor-deep: #028a67;

		--sans: ui-sans-serif, system-ui, -apple-system, 'Helvetica Neue', 'Segoe UI', Roboto, sans-serif;
		--mono: ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace;

		--gutter: clamp(1rem, 4vw, 2.5rem);
		--measure: 1080px;
	}

	:global(*),
	:global(*::before),
	:global(*::after) {
		box-sizing: border-box;
	}

	:global(html) {
		-webkit-text-size-adjust: 100%;
	}

	:global(body) {
		margin: 0;
		background: var(--paper);
		color: var(--ink);
		font-family: var(--sans);
		font-size: 16px;
		line-height: 1.5;
		/* Stops iOS Safari from tinting the page edges a different grey. */
		overflow-x: hidden;
	}

	/* One focus treatment for the whole page, in the apparatus colour. */
	:global(:focus-visible) {
		outline: 2px solid var(--phosphor-deep);
		outline-offset: 3px;
	}

	@media (prefers-reduced-motion: reduce) {
		:global(*),
		:global(*::before),
		:global(*::after) {
			animation-duration: 0.01ms !important;
			animation-iteration-count: 1 !important;
			transition-duration: 0.01ms !important;
		}
	}
</style>
