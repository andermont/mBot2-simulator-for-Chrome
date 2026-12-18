<img src="extension/toolbar128.png" width="80" alt="Robot mBot2 Simulator">

# mBot2 Simulator

[English](README.md) · **Español** · [Historial de cambios en inglés](CHANGELOG.md)

Prueba tus programas de mBot2 en [mBlock](https://ide.mblock.cc/) sin conectar un robot. El simulador aparece en el propio editor de Chrome. Puedes ver los LED, la pantalla y los movimientos mientras cambias los bloques.

**[Descargar mBot2 Simulator · beta 0.11.0](https://github.com/andermont/mBot2-simulator-for-Chrome/raw/refs/heads/main/mBot2-Simulator.zip)**

Esta beta mejora la lectura de bucles, listas, mensajes, servos, tiras LED y sensores RGB en español e inglés. Si al importar un ejercicio aparece «Entrada de lista ambigua», haz clic derecho en el robot y abre ahí el archivo `.mblock`.

Para los bloques de IA, nube y clima, inicia sesión en mBlock y selecciona el modo **Cargar**.

## Instalación en Chrome

1. Descarga el ZIP del enlace de arriba y descomprímelo en una carpeta que quieras conservar.
2. Escribe `chrome://extensions` en la barra de direcciones de Chrome.
3. Activa **Modo de desarrollador** y pulsa **Cargar descomprimida**.
4. Selecciona la carpeta que contiene `manifest.json`.
5. Abre o recarga [mBlock](https://ide.mblock.cc/) y usa el editor en español o inglés. El panel del simulador está en español.

## Actualizar

**Si ya lo tienes instalado**, descomprime el ZIP en la carpeta que cargaste en Chrome y sustituye los archivos. Pulsa Recargar en la ficha de la extensión en `chrome://extensions`. Guarda tu ejercicio y recarga la pestaña de mBlock. El robot debe mostrar la versión **0.11.0**.

## Uso

Selecciona Dispositivos → mBot2 en la vista Bloques. Pulsa un encabezado amarillo «al recibir», la bandera o el evento de inicio. El botón rojo cancela la simulación. También se admiten preguntas del Panda con condiciones simples de igualdad y envío de un mensaje. La extensión cambia entre Objetos y Dispositivos para leerlos. No requiere exportación ni la variable Secuencia.

Pulsa el robot para plegarlo o arrástralo para moverlo. Con clic derecho se abren las entradas simuladas. Puedes abrir un archivo .mblock desde ese menú para probarlo sin depender de la lectura del editor. El menú permite variar distancia, luz, sonido, desviación de línea y botones A/B. Estos valores son manuales. Un borde naranja indica un error. Despliega el robot y deja el cursor encima para leerlo.

## Prueba sin el ejercicio del Panda

1. Al recibir un mensaje nuevo, fija n a 0.
2. Repite hasta que n sea mayor que 4. Dentro del bucle cambia n en 1 y espera 0,3 segundos.
3. Muestra n en una etiqueta centrada. Debe terminar en 5.
4. Prueba otro programa con avance de 20 cm, giro de 90 grados a la derecha y avance de 10 cm. Arrastra antes el robot al centro.

## Alcance

El intérprete procesa variables, listas, operaciones aritméticas y lógicas básicas, si/si no, esperas, repeticiones, por siempre, hasta que, mensajes, brillo, LED RGB, varias etiquetas y cambios de color, borrado de pantalla, tonos por frecuencia, avance, retroceso, giro y algunos bloques de velocidad. Se pueden simular varios programas asociados al mismo mensaje en paralelo. Cada ejecución nueva cancela la anterior. Los programas que reciben mensajes pueden conservar variables y listas. Los bucles y esperas tienen límites de protección.

La representación es aproximada. Se usan 3 píxeles por cm, rueda de 6,5 cm y separación estimada de 12 cm para velocidades diferenciales. El recorrido visible está limitado por la ventana. No hay colisiones, pista, lectura física de sensores, conexión a servicios reales de red ni ejecución simultánea equivalente al robot. El texto y el orden visual de los campos afectan al reconocimiento. No se garantiza compatibilidad con todas las variantes. Si hay un robot conectado, mBlock podría enviarle instrucciones independientemente de la simulación.

## Audio, mensajes y clima

Haz clic derecho en el robot y abre **Audio, red y datos simulados**. Puedes configurar una frase, una traducción de ejemplo y datos meteorológicos. Wi-Fi y nube son virtuales. No introduzcas contraseñas reales. Para intercambiar mensajes entre pestañas, activa la opción en ambas y usa el mismo canal para LAN.

El bloque **di** usa [voces incluidas en la extensión](extension/voice/NOTICE.txt) para español de España e inglés de Estados Unidos. Prueba «Hola, uno, dos, tres» y «Hello, one, two, three». El modo automático puede equivocarse con frases cortas. El reconocimiento de voz usa la frase que escribas en el panel. No transcribe lo que dices por el micrófono.

Por defecto se graban los sonidos del programa. **Activar micro una vez** pide acceso al micrófono para la siguiente grabación. Prueba **iniciar grabación → esperar 8 segundos → detener grabación → reproducir grabación hasta que termine**. Los 8 segundos cuentan desde que empieza la grabación. El límite es de 30 segundos. Puedes interrumpirla con **Apagar micro**. El simulador no envía grabaciones a servidores.

## Desarrollo y pruebas

Para probar el código directamente, desactiva la copia anterior, carga la carpeta [extension](extension/) desde `chrome://extensions` y recarga mBlock.

Ejecuta `node test/all.cjs` desde la carpeta del proyecto. Consulta la [comparativa con la beta 0.9.4](test/COMPARISON.md) y las [pruebas locales](test/README.md). Ejecuta `node test/stress.cjs` para repetir las [100.000 pruebas internas](test/STRESS.md). Las [pruebas en Chrome](test/README.md#classroom-integration-in-the-live-editor) usan una copia de la extensión preparada para ello.

## 0.7.0 · Integración experimental

El adaptador comprueba si el editor ofrece públicamente Blockly.getMainWorkspace o ScratchBlocks.getMainWorkspace y app.workspace.onBroadcast. Son capacidades independientes. La API de Makeblock se documenta para sus extensiones nativas, por lo que su disponibilidad en la web desde Chrome no está garantizada. No se modifican las funciones internas del editor.

Con clic derecho, Blockly disponible indica que se ha recibido un grafo. Último indica cómo se tradujo la última secuencia. Blockly usa identificadores de instrucción, Editor usa etiquetas visibles en español o inglés. Mensajes API indica que se pudo registrar el receptor. En los demás casos se interpretan las condiciones sencillas del Panda. El adaptador solo consulta el espacio activo de la pestaña y no envía datos a servidores.

Las operaciones nativas admitidas incluyen control, variables, operadores básicos, mensajes, etiquetas, LED RGB y giro. Para otros bloques se intenta la lectura del editor. mBot2 Simulator sigue ejecutando su propio intérprete. No emula el firmware. Ejecuta `node test/api.cjs` para probar la integración con una API simulada.
