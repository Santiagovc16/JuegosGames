# JuegosGames

Catálogo de videojuegos para PlayStation, Xbox y Nintendo Switch. El sitio es estático y se puede servir con Python, sin instalar dependencias del proyecto.

## Vista local

Ejecuta este comando desde la carpeta del repositorio.

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Abre [la página de inicio](http://127.0.0.1:4173/).

Las diapositivas del visor se guardan en `assets/catalogos/` como WebP. Los archivos originales para descarga están en `catalogo/` y `catalogo2/`.

## Publicación

GitHub Pages publica el sitio desde la raíz de `main`. [Abre JuegosGames en vivo](https://santiagovc16.github.io/JuegosGames/?en-vivo=1) para que la pestaña compruebe cada 15 segundos si hay una versión publicada y se recargue al detectarla. La recarga se activa con `?en-vivo=1` en el enlace de la página pública.

<details>
<summary>Imágenes generadas para el inicio</summary>

Se usó la herramienta integrada de generación de imágenes de OpenAI. La imagen principal se guardó en `assets/portadas/mando.webp`. Las tres franjas de la segunda imagen se recortaron y guardaron en `assets/portadas/playstation.webp`, `assets/portadas/xbox.webp` y `assets/portadas/nintendo.webp`.

**Imagen principal**

> Use case: product-mockup. Wide landscape 3:2 cinematic product photograph for a dark Spanish video game console catalog website. One large futuristic unbranded black game controller with subtle charcoal texture, symmetrical analog sticks and pale gray buttons floats diagonally about 22 degrees in three-quarter front view, with a slim electric chartreuse green rim light. It is clearly recognizable as a controller, entirely inside the frame with comfortable breathing space and placed in the center-right, vertically centered. Deep matte almost black green backdrop with subtle drifting olive studio fog, a few small particles, and two thin green laser streaks, stylish magazine product shoot, precision and tactile materials, photoreal, premium, strong game controller silhouette. No text, no type, no wordmarks, no people, no watermark. The left edge and corners fade to nearly black naturally for seamless UI blending. Aim for enough green light to see the full controller and its thumbsticks.

**Imágenes de las tres plataformas**

> Create one 3:2 product photograph contact sheet for a web catalog. Precisely three equal full-width horizontal strips stacked vertically with straight clean cuts at exact one-third and two-thirds of the image height. I will crop each strip into a separate new product card, so center each product within its own strip with comfortable padding above and below. No borders or gaps. Top strip only: a PlayStation 5 with tall curving white side plates and matching white controller in a blue/violet dark dim studio, horizontally centered. Middle strip only: a matte black Xbox Series X console tower with black gamepad, moody green rim lighting in dark forest green studio, horizontally centered. Bottom strip only: a Nintendo Switch with red and blue Joy-Con controllers next to its black dock, moody red magenta rim lighting in a dark cranberry studio, horizontally centered. Product scenes do not extend across strips. The products should occupy approximately 44% of strip width and 85% of strip height. Realistic product photography, refined contrast and colorful atmosphere, light tracing the hardware edges, no game imagery or people, no readable writing, no watermarks. This is ONLY artwork, no UI.

</details>
