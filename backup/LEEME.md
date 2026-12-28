# Copia de seguridad del contenido desplegado

Copia hecha el **28 de diciembre de 2026**, antes de volver a desplegar.

## Por qué existe esta carpeta

La rama `main` se quedó parada el 3 de marzo de 2026 a las 13:23 (commit `049366e`).
Ese mismo día se hicieron cuatro despliegues posteriores a `gh-pages`, y **el código
fuente de esos despliegues nunca se subió**. La rama `gh-pages` solo contiene el
sitio compilado.

Consecuencia: los textos de las operaciones militares que se ven en el tooltip del
mapa existían únicamente dentro de un bundle minificado. Si se vuelve a desplegar
sobre `gh-pages`, esa rama se sobrescribe y desaparece la única copia publicada.

## Qué hay aquí

| Archivo | Contenido |
|---|---|
| `operaciones-a685e9b-final.json` / `.csv` | Las **42 operaciones** del último despliegue (3 mar, 15:58). Es la versión buena. |
| `operaciones-017ecd2-primero.json` / `.csv` | Las **37 operaciones** del primer despliegue (3 mar, 15:11). |
| `diferencias-entre-despliegues.txt` | Las 5 entradas que se añadieron entre uno y otro: todas las de Biden. |
| `sitio-desplegado-a685e9b/` | El sitio compilado completo, tal cual estaba publicado. |

Los CSV llevan BOM para que Excel respete los acentos.

## Estado actual del código

Las 42 operaciones ya están recuperadas e integradas en
`src/lib/data/presidents.ts`, en el objeto `operations`, con el texto literal sin
modificar. A eso se le ha sumado una entrada nueva para Cuba, que no existía en
ningún despliegue. Total en el código: **43**.

## Cómo restaurar

El commit del último despliegue está fijado con una etiqueta local, así que los
objetos de git no se perderán aunque se sobrescriba la rama remota:

```sh
git tag                                  # backup/gh-pages-20261228
git show backup/gh-pages-20261228        # el commit del despliegue
git push origin backup/gh-pages-20261228:gh-pages --force   # devolver gh-pages a ese estado
```

Para releer los textos desde el bundle sin depender de esta carpeta:

```sh
git cat-file -p backup/gh-pages-20261228:_app/immutable/nodes/2.BFW4Nsow.js
```

## Pendiente de revisión editorial

Erratas detectadas en el texto original, conservadas tal cual:

- **Yemen, Trump II:** «Operation contra hutíes», en inglés.
- **Siria, Bush, 2005:** «Choques fronterizos con Irak» — el país es Siria pero el
  texto dice Irak.
- **Rangos que exceden el mandato:** Afganistán «2001-2022» y Kenia «2004-presente»
  bajo Bush; Nigeria «2013-presente», Irak «2014-presente» y Afganistán
  «2015-presente» bajo Obama.
- **«presente»** quedará obsoleto solo; conviene fijar un año.
