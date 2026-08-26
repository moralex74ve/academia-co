# 🎭 LUMIÈRE Academy of Arts — Sitio Web

Página web para la academia de talentos **LUMIÈRE**: música · danza · artes visuales · canto.
Diseño editorial-artístico con enfoque en creatividad (arte) + confianza (seguridad).

## 🚀 Cómo verla

No requiere build ni dependencias. Opciones:

```bash
# Opción 1: abrir directamente
start index.html

# Opción 2: servidor local (recomendado)
python -m http.server 8080
# → http://localhost:8080
```

## 📁 Estructura

```
lumiere-academy/
├── index.html        # Las 9 secciones completas
├── css/styles.css    # Sistema de diseño completo
├── js/main.js        # Interacciones
└── assets/images/    # ← Coloca aquí tus fotos reales
```

## 🖼️ Fotos: cómo activarlas

El sitio funciona **sin fotos** (muestra arte generativo CSS como placeholder).
Para usar fotos reales, guarda tus imágenes con estos nombres exactos:

| Sección | Ruta |
|---|---|
| Hero | `assets/images/hero/bailarina.jpg`, `violin.jpg`, `paleta.jpg` |
| Disciplinas | `assets/images/disciplinas/instrumentos.jpg`, `canto.jpg`, `pintura.jpg`, `dibujo.jpg`, `danza-contemporanea.jpg`, `danza-urbana.jpg`, `danza-clasica.jpg` |
| Alumnos (carrusel) | `assets/images/alumnos/alumno-1.jpg` … `alumno-6.jpg` |
| Experiencia | `assets/images/experiencia/orquesta.jpg`, `danza.jpg` |
| Testimonios | `assets/images/testimonios/maria-g.jpg` |
| Profesores | `assets/images/profesores/*.jpg` (ver comentarios en HTML) |
| Galería | `assets/images/galeria/recital-piano.jpg`, `teatro-danza.jpg`, `expo-pintura.jpg`, `canto-ensayo.jpg`, `orquesta.jpg`, `clase-ballet.jpg` |
| Inscripción | `assets/images/inscripcion/nino-feliz.jpg` |

Al colocar una imagen en su ruta, aparece automáticamente (los placeholders usan `onerror`).

## ✏️ Personalizar

- **Colores** → variables al inicio de `css/styles.css` (`:root`)
- **Textos/precios/horarios** → directamente en `index.html`
- **Formulario** → en producción, quita el `preventDefault` marcado con `TODO producción` en `js/main.js` y apunta `action` a tu endpoint real
- **WhatsApp** → cambia el número en el enlace `.whatsapp-fab` (`wa.me/5255...`)
- **Mapa** → reemplaza la URL del iframe del footer por tu dirección

## ♿ Accesibilidad incluida

- Navegación por teclado (lightbox, carrusel, menú móvil)
- `prefers-reduced-motion` desactiva partículas, parallax y autoplay
- ARIA labels, roles y estados en todos los controles interactivos

## 🎨 Paleta

`#1A1A2E` noche · `#E8B84B` dorado · `#C74B8F` magenta · `#6C63FF` violeta · `#00C9A7` esmeralda · `#FAF7F2` crema
Tipografías: Playfair Display (títulos) · Inter (cuerpo) · Dancing Script (acentos)
