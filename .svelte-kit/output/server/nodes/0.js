import * as universal from '../entries/pages/_layout.ts.js';

export const index = 0;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_layout.svelte.js')).default;
export { universal };
export const universal_id = "src/routes/+layout.ts";
export const imports = ["_app/immutable/nodes/0.mpwrMqiv.js","_app/immutable/chunks/CfUoHP0b.js","_app/immutable/chunks/BE9FOQ3R.js","_app/immutable/chunks/BTkC2Pal.js","_app/immutable/chunks/D99NrRz6.js"];
export const stylesheets = ["_app/immutable/assets/0.BorpaYhJ.css"];
export const fonts = [];
