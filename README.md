# Ventanilla 03

Un juego web argentino de burocracia en pixel art. Atendé cinco turnos por día durante una semana en una oficina ficticia de ANSES. Juego independiente, sin vínculo con el organismo. Todos los personajes, identificadores y requisitos son ficticios.

![Marta en la ventanilla con su solicitud de asignación familiar](art/ventanilla.png)

## Cómo jugar

Compará el nombre y el número de documento del DNI con la solicitud. Revisá la firma y las pestañas de los papeles adicionales. El reglamento de la izquierda muestra el requisito nuevo y permite consultar todas las reglas vigentes.

- Si todo coincide, elegí **Aprobar**.
- Con **Marcar error**, tocá el dato del DNI y su equivalente en la solicitud, en cualquier orden. Si falta la firma, compará el espacio en blanco con la regla que la exige.
- Para los papeles adicionales, abrí su pestaña y marcá el dato o **Sin presentar** junto con la regla correspondiente.
- Elegí una frase o escribí cómo explicarías la diferencia. La evaluación depende de los puntos que marcaste. El texto libre queda en la pantalla durante el intercambio y no se almacena.
- Si encontrás más de un problema, informá cada uno antes de **Rechazar**. Para corregir una marca, volvé a la inspección y usá **Deshacer**.

Una persona por día puede ofrecerte una coima al descubrir una irregularidad. Si aceptás, aprobás el trámite sin sumar un acierto. Hay una posibilidad en tres de perder el dinero y una vida. Si rechazás la oferta, podés seguir revisando el expediente. La pausa y el cierre muestran tu balance.

El martes se agrega el turno, el miércoles la constancia de CBU, el jueves el recibo y el viernes el aval de residencia. Al perder tres vidas repetís ese día. La partida se guarda en el navegador si el almacenamiento local está habilitado. El reloj avanza con cada decisión.

## Ejecución local

El sitio estático está en `dist/`. No hay compilación ni dependencias de ejecución.

```sh
python -m http.server 8158 --bind 127.0.0.1 --directory dist
```

Abrí [localhost](http://127.0.0.1:8158/).

## Pruebas

Con Node.js 22 o posterior, un servidor local activo y Edge instalado, ejecutá en otra terminal los siguientes comandos. La prueba de navegador usa un perfil temporal, resuelve los casos leyendo los documentos visibles y comprueba la derrota y el reinicio.

```sh
node --test test/game.test.mjs test/inspection.test.mjs
npm install --no-save --package-lock=false playwright-core
node test/motion.cjs
node test/browser.cjs
node test/browser.cjs http://127.0.0.1:8158/ 375
```

Se puede elegir otro canal compatible con Playwright mediante la variable de entorno `CHANNEL`.

## Arte y sonido

El programa `art/draw.py` genera el escenario, los objetos, los retratos y los íconos con Python y Pillow. Los efectos de sellos, botones y turnero se sintetizan con Web Audio. Las fuentes Jersey 10, VT323 e IBM Plex Mono se incluyen con sus licencias en `dist/assets/`.
