# Recomendador de películas

Un test de 5 minutos arma tu perfil de cine, te asigna un arquetipo (por ejemplo "El Relojero del Suspenso con alma de Cronista") y desde ahí te recomienda una película a la vez.

## Cómo está armado

Es una página web sin servidor ni compilación: se abre `web/index.html` en el navegador y funciona.

| Archivo | Qué hace |
| --- | --- |
| `web/index.html` | La página y su diseño |
| `web/data.js` | Arquetipos, rasgos, directores, géneros, películas y duelos del test |
| `web/app.js` | El test, el cálculo del perfil y las recomendaciones |

Tus respuestas se guardan solo en tu navegador (localStorage), así que nadie más las ve.

## Cómo funciona el perfil

1. **Géneros y ánimo:** cada género suma 1 punto a sus arquetipos.
2. **Directores:** cada director marcado suma 2 a su arquetipo.
3. **Películas:** "me encantó" suma 3, "quiero verla" suma 1, "nada especial" resta 1.
4. **Duelos:** cada duelo mueve 15 puntos uno de los seis rasgos (liviana/densa, clásica/actual, Hollywood/mundo, adrenalina/contemplación, realismo/fantasía, clara/ambigua).
5. **Después de ver una película:** de 1 a 5 estrellas resta 2 o suma hasta 4.

La recomendación ordena las películas no vistas por parecido con tu perfil y sortea entre las 6 mejores.

## Próximos pasos

- Conectar TMDB para tener pósters reales y miles de películas.
- Probarlo con Francisco como primer usuario y ajustar.
- Más adelante: perfiles para amigos y familia.

Diseño completo del test: doc "Diseño del test y arquetipos" en el proyecto.
