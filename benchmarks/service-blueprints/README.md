# Prueba de carga de los dos blueprints

Guiones y datos de [service-blueprints](https://juanmaav92.github.io/es/service-blueprints), que compara [go-blueprint](https://github.com/juanMaAV92/go-blueprint) y [kotlin-quarkus-blueprint](https://github.com/juanMaAV92/kotlin-quarkus-blueprint).

| Archivo | Qué es |
|---|---|
| `build.sh` | Construye las imágenes arm64 desde los commits medidos. `GO=<ruta> KT=<ruta> ./build.sh`. La de Kotlin necesita `gh` con permiso `read:packages` |
| `run.py` | Corre en la máquina de carga: alterna los dos servicios, crea una base nueva por medición y toma CPU y memoria de cada contenedor |
| `load.js`, `peak.js` | Las cargas de k6 |
| `job.json` | Lo que se midió: pruebas, tasas, escalones y repeticiones |
| `results.jsonl` | Una línea por medición, sin editar |
| `summary.py` | `python3 summary.py results.jsonl ../../src/data/service-blueprints.json`: calcula medianas y empates, que es lo que muestra la página |

## Error conocido en la prueba de escritura

Cada usuario creado genera dos entregas: auditoría y correo de bienvenida. `run.py` no levanta ningún servicio de notificaciones y `NOTIFICATION_URL` queda en su valor por defecto (`http://localhost:8089`), así que todos los correos fallaron y volvieron a la cola.

Medianas de las cinco corridas de `write` en `results.jsonl`:

| | Go | Kotlin |
|---|---:|---:|
| Usuarios creados, y correos imposibles de entregar | 264.002 | 245.856 |
| Entregas pendientes al terminar (`outbox_pending`) | 423.846 | 418.887 |
| Pendientes de auditoría (la resta, por corrida) | 159.844 | 173.351 |

Usuarios creados = `ok` + 132.001 del calentamiento − `warm_dropped`. Kotlin creó menos porque k6 dejó sin enviar unas 18.000 escrituras de su calentamiento. Ningún correo llegó a `FAILED`: los 10 intentos no caben en los 4 minutos de carga.

Los reintentos gastaron CPU, en el servicio y en PostgreSQL, y ocuparon entregas simultáneas. Por eso la latencia, el consumo y los pendientes de `write` no sirven para comparar. Las demás pruebas no crean usuarios y no cambian. Falta repetirla con un servicio de notificaciones que responda.

## Repetirla

1. Crea tres máquinas arm64 en la misma red privada, con Docker: servicio, PostgreSQL y carga. Se usaron `c7g.large`.
2. En las dos primeras, abre la API de Docker (puerto 2375) **solo a la máquina de carga**: da control total de la máquina.
3. Carga las imágenes en la del servicio, y copia `run.py`, `load.js`, `peak.js` y `job.json` a `/bench/` en la de carga.
4. En la de carga, crea `/bench/env.json` con `svc` y `db` (IP privadas), `bucket` (un bucket de S3 para los resultados) y las imágenes `pg` y `k6`.
5. Corre `python3 /bench/run.py /bench/job.json`. Tarda unas 4,5 horas. Con `"shutdown": true`, **apaga las tres máquinas al terminar**.
