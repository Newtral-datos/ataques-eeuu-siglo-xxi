# Cómo incrustar el gráfico

## Snippet para el CMS

Sustituye el bloque actual por este. La diferencia: la altura ya no se fija a
mano, la manda el propio gráfico.

```html
<div style="width: 100%; max-width: 1200px; margin: 0 auto;">
  <iframe
    id="iframe-ataques-eeuu"
    src="https://newtral-datos.github.io/ataques-eeuu-siglo-xxi/"
    style="width: 100%; height: 1700px; border: none; display: block;"
    scrolling="no"
    title="Qué países ha atacado cada gobierno de EE.UU. en el siglo XXI"
    allowfullscreen
    loading="lazy">
  </iframe>
</div>

<script>
  (function () {
    var iframe = document.getElementById('iframe-ataques-eeuu');
    var ORIGEN = 'https://newtral-datos.github.io';
    var TIPO = 'ataques-eeuu-siglo-xxi:height';

    window.addEventListener('message', function (event) {
      if (event.origin !== ORIGEN) return;
      var data = event.data;
      if (!data || data.type !== TIPO || typeof data.height !== 'number') return;
      iframe.style.height = data.height + 'px';
    });
  })();
</script>
```

### Qué cambia respecto al anterior

| | Antes | Ahora |
|---|---|---|
| Altura | 1000 px en móvil, 1800 px en escritorio, fijas | La que mida el contenido |
| Móvil | El contenido mide ~1887 px: **se cortaban unos 890** | Completo |
| Escritorio | El contenido mide ~1665 px: sobraban ~135 de hueco | Ajustado |
| Al cambiar de mandato | La altura no se movía | Se reajusta sola |
| `resize` | Hacía falta un listener propio | Ya no |

### Detalles que importan

- **`height: 1700px` en el `style` no es decorativo.** Es la altura provisional
  hasta que llega el primer mensaje, y evita que el hueco salte de 0 a 1700 a la
  vista del lector. Si se quita, el bloque colapsa durante un instante.
- **`scrolling="no"`** evita una barra de scroll interna cuando la altura y el
  contenido difieren por un píxel de redondeo.
- **La comprobación de `event.origin`** es lo que impide que cualquier otro
  iframe de la página pueda redimensionar este. No la quites.
- Si alguna vez se publica en otro dominio (una preview, un staging), hay que
  añadir ese origen a la comprobación.

## Cómo funciona por dentro

`src/lib/embed.ts` observa el alto de `<html>` con un `ResizeObserver` y hace
`postMessage` al padre cada vez que cambia. Se activa desde `+layout.svelte` y
no hace nada si la página no está dentro de un iframe.

El mensaje es `{ type: 'ataques-eeuu-siglo-xxi:height', height: <número> }`. Va
con `targetOrigin: '*'` porque el dominio que incrusta varía (web, preview del
CMS) y el contenido del mensaje es un número sin nada sensible. Quien filtra es
el receptor, comprobando `event.origin`.

## Zoom del mapa

El mapa admite zoom de 1× a 12×, pero **no secuestra el scroll de la página**,
que es lo que rompe las piezas incrustadas:

- **Rueda del ratón:** solo con `Ctrl` o `Cmd` pulsado. En trackpad de Mac, el
  gesto de pellizco ya envía eso, así que funciona sin tocar nada.
- **Táctil:** solo con dos dedos. Un dedo desplaza la página, como el lector
  espera; si intenta arrastrar el mapa con uno, aparece un aviso de «Arrastra
  con dos dedos» durante dos segundos.
- **Arrastrar con el ratón:** mueve el mapa cuando está ampliado.
- **Botones `+`, `−` y `Todo`**, abajo a la derecha: la vía accesible y la única
  que no depende de gestos.

Los códigos de país y los puntos se dibujan fuera del grupo ampliado, así que
mantienen su tamaño a cualquier nivel de zoom en vez de agigantarse.
