# Pruebas locales de mBot2 Simulator

La rama de trabajo puede cambiar sin generar otro ZIP. La versión del manifiesto se conserva durante las pruebas. Cuando se distribuya un paquete diferente al último ZIP, usar una versión nueva que lo identifique. Estas pruebas no hacen push ni generan versiones.

## Cómo repetirlas

Desde la raíz del proyecto, con Node 24, ejecuta `node test/todo.cjs` para los casos independientes y `node test/todo.cjs --proyectos` para incluir los proyectos de esta máquina. Este último busca los ejercicios en la carpeta superior y la demo en ../referencia-mblock/demo/demo.mblock. Los ejercicios privados no forman parte del paquete. Para otros archivos usa `node pruebas-cobertura.cjs archivo.mblock`.

`node test/bloques.cjs --informe` actualiza [COBERTURA.md](COBERTURA.md). El catálogo se obtuvo de los bloques principales de la paleta de mBot2 en español. Se normalizaron los identificadores de los dispositivos y los dos identificadores dinámicos de la variable y la lista. Los cuatro bloques de Wi-Fi se repiten en dos categorías.

## Navegador

Ejecuta `node test/servidor.cjs archivo1.mblock archivo2.mblock` con las rutas de los proyectos que quieras probar y abre la dirección local indicada. Sin argumentos solo se ejecutan los casos sintéticos y de interfaz. El servidor escucha en la interfaz local y sirve los proyectos especificados durante un máximo de 30 minutos. Se puede cerrar antes con Ctrl+C.

El laboratorio carga los scripts por separado en el orden del manifiesto. Simula chrome.runtime, el reloj de las pruebas por bloque y las órdenes del oscilador. Instrumenta la copia de simulator.js que sirve en memoria para comprobar el lienzo y el panel cerrado. Los SVG de prueba reproducen campos observados en el editor. Los gestos son sintéticos y no prueban la captura física del puntero. No se instalan extensiones.

## Resultado local del 18 de diciembre de 2026

- [Comparativa con la anterior descarga pública 0.9.1](COMPARATIVA.md). Se reproduce con `node test/comparar.cjs --informe` desde el repositorio con el commit 9de5eb8 disponible. Se ejecuta la misma batería en las dos copias, sin cambiar de rama.
- 168 tipos educativos con al menos un resultado comprobado y 3 tipos de audio. Los 37 restantes pertenecen a audio, LAN, IA o IoT. El archivo `test/ejemplos.json` contiene 95 modelos normalizados de bloques exportados desde la paleta. Los valores predeterminados proceden de los campos y las entradas de respaldo del editor.
- 657 combinaciones y límites en `test/combinaciones.cjs`. Se ejercitan las dos formas de envío de mensajes, la primera vuelta del bucle, los servos, las tiras, el sensor cuádruple y los motores.
- 28 secuencias de 11 archivos terminaron con fotogramas. Hay aserciones adicionales sobre colores, la cuenta atrás del ejercicio y el encuentro de las dos etiquetas en 3 y 4.
- 12 pruebas de interfaz en el laboratorio. Incluyen el primer fotograma de un bucle, la lectura visual en español, el panel de sensores, el repintado de gráficos y la miniatura.
- Queda pendiente cargar esta copia como extensión de Chrome en un perfil de pruebas. Hay que validar también las variantes de menú, los cambios de proyecto, el solapamiento de eventos y la precisión frente a un robot físico.

Los archivos de test son exclusivos del repositorio. Empaquetar solo los scripts y recursos declarados en el manifiesto.
