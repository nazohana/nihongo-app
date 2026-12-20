# Nihongo N5/N4

App web offline para estudiar japonés (JLPT N5 y N4) en español. Se instala en el iPad o en el móvil desde Safari con «Añadir a pantalla de inicio».

- La raíz del repositorio es la app compilada que sirve GitHub Pages.
- `fuente/` tiene el código (React + Vite). Para recompilar: `cd fuente && npm install && npm run build`, y copiar `fuente/dist/` a la raíz.
- El progreso se guarda en el dispositivo y, si conectas un token en Perfil, se sincroniza en un Gist privado.
