# TIN TAN FÚTBOL

Aplicación web progresiva (PWA) instalable en Android. Diseñada como primera versión offline-first para comparar equipos, registrar estadísticas y guardar pronósticos.

## Archivos
- `index.html`: estructura de la aplicación.
- `styles.css`: diseño adaptable a móvil y ordenador.
- `app.js`: almacenamiento local, estadísticas y motor orientativo de comparación.
- `manifest.json`: configuración de instalación.
- `sw.js`: caché para funcionamiento sin conexión.
- `icon.svg`: icono.

## Publicar en GitHub Pages
1. Crea un repositorio público llamado `tin-tan-futbol`.
2. Sube **todos los archivos de esta carpeta a la raíz del repositorio** (no dentro de otra carpeta).
3. En GitHub entra en **Settings → Pages**.
4. En “Build and deployment”, selecciona **Deploy from a branch**.
5. Selecciona la rama `main` y la carpeta `/ (root)`, y pulsa Save.
6. Espera a que GitHub publique la web. Abre la dirección que aparece en Settings → Pages.

## Instalar en Android
1. Abre la dirección publicada con Chrome en Android.
2. Pulsa el menú de Chrome y selecciona “Instalar aplicación” o “Añadir a pantalla de inicio”.
3. Para generar un paquete APK distribuible, utiliza PWABuilder con la URL publicada y revisa sus requisitos de firma y empaquetado. La publicación web por sí sola no genera automáticamente un APK.

## Uso
- En **Partidos**, introduce resultados y estadísticas de los encuentros.
- En **Analizar**, escribe los nombres de los dos equipos y genera el informe.
- Guarda el pronóstico y, cuando se dispute el encuentro, registra el resultado.
- En **Datos**, exporta copias JSON y CSV o restaura una copia.

## Alcance y limitaciones de esta versión
- La aplicación guarda la información en el almacenamiento local del navegador/dispositivo. Los datos no se sincronizan automáticamente entre móvil y ordenador.
- Funciona sin conexión después de la primera carga correcta.
- Las estadísticas automáticas, resultados en directo, lesiones, calendario y datos avanzados requieren integrar un proveedor externo de datos futbolísticos.
- No se incluye una API ni una clave de proveedor. No publiques claves secretas en un repositorio público.
- Los ataques peligrosos, remates a puerta y córneres deben proceder de una fuente que realmente ofrezca esos campos. Si un dato no existe, debe quedar sin informar; no se debe inventar.
- El cálculo 1X2 actual es una estimación heurística basada en los partidos registrados, no un modelo calibrado ni una recomendación de apuesta. Necesita validación histórica antes de confiar en sus probabilidades.
- La clasificación ofensiva/defensiva es orientativa y mejora con una muestra amplia y comparable.

## Próximas mejoras recomendadas
1. Conectar un proveedor de estadísticas y fijar qué competiciones cubre.
2. Importar automáticamente calendario, resultados y estadísticas por mitades.
3. Separar local/visitante, competición y temporada en los modelos.
4. Añadir métricas de descanso calculadas desde el calendario.
5. Validar las predicciones con Brier Score, log loss y tasa de acierto, evitando evaluar con datos futuros.
6. Añadir sincronización segura entre dispositivos y una API backend para proteger credenciales.

## Privacidad
Los registros se guardan localmente en el dispositivo. Si borras los datos del navegador o desinstalas la aplicación, puedes perderlos; exporta copias periódicamente.
