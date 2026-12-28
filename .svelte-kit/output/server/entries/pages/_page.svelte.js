import { b as ensure_array_like, c as attr_class, d as attr_style, s as stringify, a as attr, e as escape_html, f as bind_props, i as derived, h as head } from "../../chunks/index.js";
import "../../chunks/url.js";
import "@sveltejs/kit/internal/server";
import "../../chunks/root.js";
import * as d3 from "d3";
import "topojson-client";
const partyColors = {
  republican: { fill: "#e91d0e", text: "#b3170b" },
  democrat: { fill: "#0044aa", text: "#003a91" }
};
const countries = {
  "Afganistán": { en: "Afghanistan", abbr: "AFG" },
  "Cuba": { en: "Cuba", abbr: "CUB" },
  "Etiopía": { en: "Ethiopia", abbr: "ETI" },
  "Filipinas": { en: "Philippines", abbr: "FIL" },
  "Irak": { en: "Iraq", abbr: "IRK" },
  "Irán": { en: "Iran", abbr: "IRN" },
  "Kenia": { en: "Kenya", abbr: "KEN" },
  "Libia": { en: "Libya", abbr: "LIB" },
  "Nigeria": { en: "Nigeria", abbr: "NIG" },
  "Pakistán": { en: "Pakistan", abbr: "PAK" },
  "Siria": { en: "Syria", abbr: "SIR" },
  "Somalia": { en: "Somalia", abbr: "SOM" },
  "Venezuela": { en: "Venezuela", abbr: "VEN" },
  "Yemen": { en: "Yemen", abbr: "YEM" },
  "Yibuti": { en: "Djibouti", abbr: "YIB" }
};
const presidents = [
  {
    id: "bush",
    name: "George W. Bush",
    shortName: "Bush",
    period: "2001-2009",
    image: "https://live.staticflickr.com/65535/55124073692_95fa3dd838_n.jpg",
    countries: ["Afganistán", "Irak", "Yemen", "Kenia", "Siria", "Pakistán", "Somalia", "Etiopía", "Filipinas", "Yibuti"],
    party: "republican"
  },
  {
    id: "obama",
    name: "Barack Obama",
    shortName: "Obama",
    period: "2009-2017",
    image: "https://live.staticflickr.com/65535/55125195969_47afdd89d7_n.jpg",
    countries: ["Afganistán", "Irak", "Yemen", "Siria", "Nigeria", "Pakistán", "Somalia", "Libia"],
    party: "democrat"
  },
  {
    id: "trump1",
    name: "Donald Trump",
    shortName: "Trump I",
    period: "2017-2021",
    image: "https://live.staticflickr.com/65535/55125344785_1e1f455326_n.jpg",
    countries: ["Irak"],
    party: "republican"
  },
  {
    id: "biden",
    name: "Joe Biden",
    shortName: "Biden",
    period: "2021-2025",
    image: "https://live.staticflickr.com/65535/55124060927_38e1c8b82b_n.jpg",
    countries: ["Afganistán", "Irak", "Yemen", "Siria", "Somalia"],
    party: "democrat"
  },
  {
    id: "trump2",
    name: "Donald Trump",
    shortName: "Trump II",
    period: "2025-actualidad",
    image: "https://live.staticflickr.com/65535/55124073697_01fd6efa07_n.jpg",
    countries: ["Irak", "Yemen", "Siria", "Nigeria", "Somalia", "Irán", "Venezuela", "Cuba"],
    party: "republican"
  }
];
const allCountries = Object.keys(countries).sort((a, b) => {
  const diff = mandateCount(b) - mandateCount(a);
  return diff !== 0 ? diff : a.localeCompare(b, "es");
});
function mandateCount(country) {
  return presidents.filter((p) => p.countries.includes(country)).length;
}
function shortPeriod(period) {
  return period.replace("actualidad", "hoy");
}
function abbr(country) {
  return countries[country]?.abbr ?? country.slice(0, 3).toUpperCase();
}
function englishName(country) {
  return countries[country]?.en ?? country;
}
const operations = {
  bush: [
    { country: "Afganistán", operation: "Guerra en Afganistán", years: "2001-2022" },
    { country: "Afganistán", operation: "Operación Libertad Duradera Fase 1", years: "2001-2003" },
    { country: "Filipinas", operation: "Operación Águila Libre", years: "2002" },
    { country: "Pakistán", operation: "Asistencia de EEUU a Pakistán", years: "2002-2005" },
    { country: "Yibuti", operation: "Operación Libertad Duradera - Cuerno de África", years: "2002-2006" },
    { country: "Etiopía", operation: "Operación Libertad Duradera - Cuerno de África", years: "2003-2015" },
    { country: "Irak", operation: "Operación Libertad Iraquí", years: "2003-2011" },
    { country: "Kenia", operation: "Operación Libertad Duradera - Cuerno de África", years: "2004-presente" },
    { country: "Siria", operation: "Choque fronterizo con Siria", years: "2004" },
    { country: "Pakistán", operation: "Ataques con drones en Pakistán", years: "2005" },
    { country: "Pakistán", operation: "Ataques con drones en Waziristán", years: "2005-2006" },
    { country: "Siria", operation: "Choques fronterizos con Irak", years: "2005" },
    { country: "Yemen", operation: "Misión antiterrorista/drones", years: "2005-presente" },
    { country: "Pakistán", operation: "Ataques con drones (campaña)", years: "2006-2010" },
    { country: "Somalia", operation: "Apoyo a AMISOM", years: "2006-2008" },
    { country: "Pakistán", operation: "Violación del espacio aéreo", years: "2008" },
    { country: "Pakistán", operation: "Ataques con drones en Waziristán (cont.)", years: "2008-2009" },
    { country: "Siria", operation: "Redada de Abu Kamal", years: "2008" },
    { country: "Somalia", operation: "Ataque a base de Al-Qaeda", years: "2008" }
  ],
  obama: [
    { country: "Yemen", operation: "Ataques con misiles de crucero Al-Majalah", years: "2009" },
    { country: "Pakistán", operation: "Choque fronterizo", years: "2010" },
    { country: "Libia", operation: "Operación Amanecer de la Odisea", years: "2011" },
    { country: "Somalia", operation: "Misión de rescate de rehenes", years: "2012" },
    { country: "Nigeria", operation: "Operación Escudo de Junípero", years: "2013-presente" },
    { country: "Irak", operation: "Operación Determinación Inherente", years: "2014-presente" },
    { country: "Siria", operation: "Intervención en guerra civil siria", years: "2014-2019" },
    { country: "Afganistán", operation: "Operación Centinela de la Libertad", years: "2015-presente" },
    { country: "Yemen", operation: "Ataques con misiles de crucero", years: "2016" }
  ],
  trump1: [
    { country: "Irak", operation: "Protección de Embajada de Bagdad tras ataques con misiles a milicias", years: "2019-2020" }
  ],
  biden: [
    { country: "Afganistán", operation: "Ataque con drones", years: "2022" },
    { country: "Siria", operation: "Operación en Siria", years: "2022" },
    { country: "Irak", operation: "Ataques a grupos pro iraníes", years: "2023" },
    { country: "Somalia", operation: "Operación contra el terrorismo", years: "2023" },
    { country: "Yemen", operation: "Ataques aéreos contra los hutíes", years: "2024" }
  ],
  trump2: [
    { country: "Irak", operation: "Operación contra ISIS", years: "2025" },
    { country: "Irán", operation: "Ataque a infraestructuras críticas de Irán", years: "2025" },
    { country: "Nigeria", operation: "Operación contra ISIS", years: "2025" },
    { country: "Siria", operation: "Operación contra ISIS", years: "2025-2026" },
    { country: "Somalia", operation: "Operación contra el terrorismo", years: "2025" },
    { country: "Yemen", operation: "Operation contra hutíes", years: "2025" },
    { country: "Cuba", operation: "Ataque contra el programa ofensivo de drones y misiles", years: "2026" },
    { country: "Irán", operation: "Guerra contra Irán", years: "2026" },
    { country: "Venezuela", operation: "Operación contra Maduro", years: "2026" }
  ]
};
function operationsFor(presidentId, country) {
  return (operations[presidentId] ?? []).filter((o) => o.country === country);
}
function operationCount(presidentId) {
  return (operations[presidentId] ?? []).length;
}
function PresidentSelector($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { presidents: presidents2, selectedId = void 0 } = $$props;
    $$renderer2.push(`<div class="selector svelte-1uxl1pt"><h2 class="eyebrow svelte-1uxl1pt">Mandato</h2> <div class="row svelte-1uxl1pt" role="group" aria-label="Elige un mandato presidencial"><!--[-->`);
    const each_array = ensure_array_like(presidents2);
    for (let i = 0, $$length = each_array.length; i < $$length; i++) {
      let president = each_array[i];
      const selected = selectedId === president.id;
      const colors = partyColors[president.party];
      $$renderer2.push(`<div class="slot svelte-1uxl1pt"><button${attr_class("card svelte-1uxl1pt", void 0, { "selected": selected })}${attr_style(`--party: ${stringify(colors.fill)}; --party-text: ${stringify(colors.text)}`)}${attr("aria-pressed", selected)}><img class="portrait svelte-1uxl1pt"${attr("src", president.image)} alt="" width="96" height="96" loading="lazy"/> <span class="name svelte-1uxl1pt">${escape_html(president.shortName)}</span> <span class="period svelte-1uxl1pt">${escape_html(shortPeriod(president.period))}</span></button></div>`);
    }
    $$renderer2.push(`<!--]--></div></div>`);
    bind_props($$props, { selectedId });
  });
}
function WorldMap($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      highlighted,
      hovered = null,
      accent,
      accentText,
      countLabel,
      periodLabel,
      operationsFor: operationsFor2
    } = $$props;
    const WIDTH = 960;
    const projection = d3.geoNaturalEarth1().rotate([-12, 0]);
    projection.fitWidth(WIDTH, { type: "Sphere" });
    {
      const [tx, ty] = projection.translate();
      projection.translate([tx, ty - projection([0, 83])[1]]);
    }
    const HEIGHT = Math.round(projection([0, -58])[1]);
    const path = d3.geoPath(projection);
    const graticule = d3.geoGraticule().step([20, 20]);
    const spanishByEnglish = new Map(Object.entries(countries).map(([es, info]) => [info.en, es]));
    let features = [];
    let bordersPath = "";
    let compact = false;
    const dotR = derived(() => 2.6);
    const highlightedEnglish = derived(() => new Set(highlighted.map(englishName)));
    let transform = d3.zoomIdentity;
    const zoomed = derived(() => transform.k > 1.001);
    const vbH = derived(() => HEIGHT);
    const centroids = derived(() => {
      if (!features.length) return [];
      return highlighted.map((country) => {
        const en = englishName(country);
        const feature = features.find((f) => f.properties.name === en);
        if (!feature) return null;
        const [cx, cy] = projection(d3.geoCentroid(feature));
        return { country, code: abbr(country), cx, cy };
      }).filter((d) => d !== null);
    });
    const tags = derived(() => {
      const placed = [];
      const visible = centroids().map((c) => ({ ...c, cx: transform.applyX(c.cx), cy: transform.applyY(c.cy) })).filter((c) => c.cx > -10 && c.cx < WIDTH + 10 && c.cy > -10 && c.cy < vbH() + 10).sort((a, b) => a.cy - b.cy);
      const GAP = 13;
      const COLUMN = 54;
      for (const item of visible) {
        let ly = item.cy;
        for (let i = 0; i < 40; i++) {
          const clash = placed.some((p) => Math.abs(p.cx - item.cx) < COLUMN && Math.abs(p.ly - ly) < GAP);
          if (!clash) break;
          ly += 3;
        }
        placed.push({ ...item, ly });
      }
      return placed;
    });
    const hoveredTag = derived(() => tags().find((t) => t.country === hovered) ?? null);
    const tipPos = derived(() => {
      if (!hoveredTag()) return null;
      const xPct = hoveredTag().cx / WIDTH * 100;
      const yPct = hoveredTag().cy / vbH() * 100;
      const below = hoveredTag().cy < vbH() / 2;
      return {
        left: Math.min(Math.max(xPct, 16), 84),
        top: yPct,
        shift: below ? "14px" : "calc(-100% - 14px)"
      };
    });
    function fillFor(name) {
      if (!highlightedEnglish().has(name)) return "var(--map-land)";
      return spanishByEnglish.get(name) === hovered ? "var(--ink)" : accent;
    }
    $$renderer2.push(`<figure class="panel svelte-1powdm2"${attr_style(`--accent: ${stringify(accent)}; --accent-text: ${stringify(accentText)}`)}><div class="sheet svelte-1powdm2">`);
    {
      $$renderer2.push("<!--[!-->");
      $$renderer2.push(`<svg${attr("viewBox", `0 0 ${stringify(WIDTH)} ${stringify(vbH())}`)} preserveAspectRatio="xMidYMid meet" aria-hidden="true"${attr_class("svelte-1powdm2", void 0, { "zoomed": zoomed() })}><g${attr("transform", `translate(${stringify(transform.x)},${stringify(transform.y)}) scale(${stringify(transform.k)})`)}><g class="graticule svelte-1powdm2"><path${attr("d", path(graticule()) ?? "")} class="svelte-1powdm2"></path></g><g class="land svelte-1powdm2"><!--[-->`);
      const each_array = ensure_array_like(features);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let feature = each_array[$$index];
        const es = spanishByEnglish.get(feature.properties.name);
        const struck = highlightedEnglish().has(feature.properties.name);
        $$renderer2.push(`<path${attr("d", path(feature) ?? "")}${attr("fill", fillFor(feature.properties.name))} role="img"${attr("aria-label", es ?? feature.properties.name)}${attr_class("svelte-1powdm2", void 0, { "struck": struck })}></path>`);
      }
      $$renderer2.push(`<!--]--></g><path class="borders svelte-1powdm2"${attr("d", bordersPath)}></path></g><g class="tags svelte-1powdm2"><!--[-->`);
      const each_array_1 = ensure_array_like(tags());
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let tag = each_array_1[$$index_1];
        const active = tag.country === hovered;
        if (Math.abs(tag.ly - tag.cy) > 2) {
          $$renderer2.push("<!--[-->");
          $$renderer2.push(`<line${attr_class("leader svelte-1powdm2", void 0, { "active": active })}${attr("x1", tag.cx + 3)}${attr("y1", tag.cy)}${attr("x2", tag.cx + 8)}${attr("y2", tag.ly)}></line>`);
        } else {
          $$renderer2.push("<!--[!-->");
        }
        $$renderer2.push(`<!--]--><circle${attr_class("dot svelte-1powdm2", void 0, { "active": active })}${attr("cx", tag.cx)}${attr("cy", tag.cy)}${attr("r", active ? dotR() * 1.5 : dotR())}></circle>`);
        {
          $$renderer2.push("<!--[!-->");
          $$renderer2.push(`<text${attr_class("code svelte-1powdm2", void 0, { "active": active })}${attr("x", tag.cx + 11)}${attr("y", tag.ly)}>${escape_html(tag.code)}</text>`);
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--></g></svg> `);
      if (hoveredTag() && tipPos()) {
        $$renderer2.push("<!--[-->");
        $$renderer2.push(`<div${attr_class("tip svelte-1powdm2", void 0, { "pinned": compact })}${attr_style(`left: ${tipPos().left}%; top: ${tipPos().top}%; --shift: ${tipPos().shift}`)} aria-hidden="true"><p class="tip-country svelte-1powdm2">${escape_html(hoveredTag().country)}</p> <ul class="svelte-1powdm2"><!--[-->`);
        const each_array_2 = ensure_array_like(operationsFor2(hoveredTag().country));
        for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
          let op = each_array_2[$$index_2];
          $$renderer2.push(`<li class="svelte-1powdm2"><span class="tip-years svelte-1powdm2">${escape_html(op.years)}</span> – ${escape_html(op.operation)}</li>`);
        }
        $$renderer2.push(`<!--]--></ul></div>`);
      } else {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--> `);
      {
        $$renderer2.push("<!--[!-->");
      }
      $$renderer2.push(`<!--]--> <div class="zoom-controls svelte-1powdm2"><button type="button" aria-label="Acercar el mapa" class="svelte-1powdm2">+</button> <button type="button"${attr("disabled", !zoomed(), true)} aria-label="Alejar el mapa" class="svelte-1powdm2">−</button> <button type="button"${attr("disabled", !zoomed(), true)} aria-label="Ver el mapa entero" class="svelte-1powdm2">Todo</button></div>`);
    }
    $$renderer2.push(`<!--]--></div> <figcaption class="svelte-1powdm2"><span class="count svelte-1powdm2">${escape_html(countLabel)}</span> <span class="period svelte-1powdm2">${escape_html(periodLabel)}</span></figcaption></figure>`);
    bind_props($$props, { hovered });
  });
}
function BarChart($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { selectedId = void 0 } = $$props;
    const data = presidents.map((p) => ({
      id: p.id,
      name: p.shortName,
      period: shortPeriod(p.period),
      count: p.countries.length,
      colors: partyColors[p.party]
    }));
    const maxCount = Math.max(...data.map((d) => d.count));
    $$renderer2.push(`<section class="chart svelte-9fnibp"><h2 class="eyebrow svelte-9fnibp">Países atacados por mandato</h2> <ol class="svelte-9fnibp"><!--[-->`);
    const each_array = ensure_array_like(data);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let item = each_array[$$index];
      const selected = selectedId === item.id;
      $$renderer2.push(`<li class="svelte-9fnibp"><button${attr_class("bar-row svelte-9fnibp", void 0, { "selected": selected })}${attr_style(`--party: ${stringify(item.colors.fill)}; --party-text: ${stringify(item.colors.text)}`)}${attr("aria-pressed", selected)}><span class="label"><span class="name svelte-9fnibp">${escape_html(item.name)}</span> <span class="period svelte-9fnibp">${escape_html(item.period)}</span></span> <span class="track svelte-9fnibp"><span class="bar svelte-9fnibp"${attr_style(`width: ${stringify(item.count / maxCount * 100)}%`)}></span></span> <span class="count svelte-9fnibp">${escape_html(item.count)}</span></button></li>`);
    }
    $$renderer2.push(`<!--]--></ol></section>`);
    bind_props($$props, { selectedId });
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let selectedId = "trump2";
    let hovered = null;
    const selected = derived(() => presidents.find((p) => p.id === selectedId) ?? presidents[0]);
    const shown = derived(() => allCountries.filter((c) => selected().countries.includes(c)));
    const accent = derived(() => partyColors[selected().party].fill);
    const accentText = derived(() => partyColors[selected().party].text);
    const countLabel = derived(() => {
      const n = shown().length;
      const ops = operationCount(selected().id);
      return `${n} ${n === 1 ? "país" : "países"} · ${ops} ${ops === 1 ? "operación" : "operaciones"}`;
    });
    const opsFor = derived(() => (country) => operationsFor(selected().id, country));
    const periodLabel = derived(() => selected().period);
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("1uha8ag", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>Qué países ha atacado cada gobierno de EE.UU. en el siglo XXI</title>`);
        });
        $$renderer4.push(`<meta name="description" content="Mapa interactivo de los países atacados por cada administración estadounidense desde 2001, mandato por mandato."/> <meta name="theme-color" content="#ffffff"/>`);
      });
      $$renderer3.push(`<main class="svelte-1uha8ag"><header class="svelte-1uha8ag"><h1 class="svelte-1uha8ag">Qué países ha atacado cada gobierno de EE.UU. en el siglo XXI</h1></header> `);
      PresidentSelector($$renderer3, {
        presidents,
        get selectedId() {
          return selectedId;
        },
        set selectedId($$value) {
          selectedId = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----> `);
      WorldMap($$renderer3, {
        highlighted: shown(),
        accent: accent(),
        accentText: accentText(),
        countLabel: countLabel(),
        periodLabel: periodLabel(),
        operationsFor: opsFor(),
        get hovered() {
          return hovered;
        },
        set hovered($$value) {
          hovered = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----> <section class="roster svelte-1uha8ag"${attr_style(`--accent-text: ${stringify(accentText())}`)}><h2 class="eyebrow svelte-1uha8ag">Atacados por ${escape_html(selected().name)} · ${escape_html(shortPeriod(selected().period))}</h2> <ul class="entries svelte-1uha8ag"><!--[-->`);
      const each_array = ensure_array_like(shown());
      for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
        let country = each_array[$$index_1];
        $$renderer3.push(`<li><div${attr_class("entry svelte-1uha8ag", void 0, { "active": hovered === country })} role="group"${attr("aria-label", country)}><p class="head svelte-1uha8ag"><span class="code svelte-1uha8ag">${escape_html(abbr(country))}</span> <span class="place svelte-1uha8ag">${escape_html(country)}</span></p> <ul class="ops svelte-1uha8ag"><!--[-->`);
        const each_array_1 = ensure_array_like(operationsFor(selected().id, country));
        for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
          let op = each_array_1[$$index];
          $$renderer3.push(`<li class="svelte-1uha8ag"><span class="years svelte-1uha8ag">${escape_html(op.years)}</span> ${escape_html(op.operation)}</li>`);
        }
        $$renderer3.push(`<!--]--></ul></div></li>`);
      }
      $$renderer3.push(`<!--]--></ul></section> `);
      BarChart($$renderer3, {
        get selectedId() {
          return selectedId;
        },
        set selectedId($$value) {
          selectedId = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----> <footer class="svelte-1uha8ag"><p class="svelte-1uha8ag">Cada país se cuenta una sola vez por mandato, con independencia del número de
      operaciones. Los mandatos de Donald Trump se contabilizan por separado.</p></footer></main>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}
export {
  _page as default
};
