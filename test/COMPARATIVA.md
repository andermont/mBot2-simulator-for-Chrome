# Comparación de mBot2 Simulator

Se usa la misma batería para la anterior descarga pública 0.9.1 (9de5eb8) y la beta 0.9.4. Un caso positivo comprueba una variante del intérprete. La comparación no incluye los atajos de lectura visual del editor ni garantiza equivalencia física. Hay cuatro bloques duplicados en IA e IoT que se cuentan una vez en el total.

| Grupo | Inventario | 0.9.1 | Local | Cambio |
|---|---:|---:|---:|---:|
| Educativos | 168 | 32 | 168 | 136 |
| Total | 208 | 32 | 171 | 139 |
| Audio | 17 | 0 | 3 | 3 |
| LED | 11 | 3 | 11 | 8 |
| Pantalla | 13 | 4 | 13 | 9 |
| Detección de movimiento | 12 | 0 | 12 | 12 |
| Detección | 13 | 0 | 13 | 13 |
| LAN | 5 | 0 | 0 | 0 |
| IA | 8 | 0 | 0 | 0 |
| IoT | 14 | 0 | 0 | 0 |
| Eventos | 11 | 1 | 11 | 10 |
| Control | 14 | 7 | 14 | 7 |
| Operadores | 19 | 13 | 19 | 6 |
| Variables | 17 | 3 | 17 | 14 |
| Mis bloques | 0 | 0 | 0 | 0 |
| Chasis | 15 | 1 | 15 | 14 |
| Puerto de extensión | 24 | 0 | 24 | 24 |
| Ultrasonidos | 7 | 0 | 7 | 7 |
| Sensor cuádruple RGB | 12 | 0 | 12 | 12 |

La fila educativa incluye operadores, control, pantalla, LED, eventos, variables, sensores, chasis y puertos de extensión. Audio se contabiliza aparte. Mis bloques depende del proyecto.

## Cómo leer el resultado

Se comprueba al menos un ejemplo por tipo. La prueba de giro se ajustó al menú español de mBlock, donde izquierda se exporta como cw. La referencia pública pasa 32 ejemplos con esa corrección. La batería de combinaciones y las pruebas de navegador se contabilizan aparte.

- La simulación de sensores usa datos introducidos en el panel. El chasis usa una geometría estimada. Los pines digitales se modelan como 0 y 5 V, y PWM como un valor medio.
- Las pruebas de calibración, modo MakeX, parámetros de chasis y bloqueo verifican cambios de estado virtual. No verifican firmware, fricción, calibración física ni reglas de competición.
- El seguimiento de Panda muestra coordenadas en el simulador. No controla el objeto del escenario. La animación arco iris y la expresión de espera del ultrasonido tienen una representación aproximada.
- Python solo admite llamadas de consola con un literal de texto entre comillas dobles. No se ejecuta código de los archivos. Las posiciones de etiquetas se han comprobado en el centro y por coordenadas.
- La lectura visual depende de los textos en español. La ejecución en el laboratorio usa una interfaz de Chrome simulada. Queda por probar la instalación en Chrome con el editor real y con distintos proyectos abiertos.

## Pendientes o sin prueba positiva

- Audio — play_audio_until_3, play_audio_3, start_record, stop_record, play_record_until, play_record, play_music_with_tone_and_note_2, play_music_with_note, add_audio_speed, set_audio_speed, get_audio_speed, add_volume, set_volume, get_volume
- LAN — set_wifi_broadcast, set_wifi_broadcast_with_value, wifi_broadcast_when_received_message, wifi_broadcast_get_value, set_wifi_channels
- IA — wifi_set, wifi_is_connect, wifi_reconnect, wifi_disconnect, speak_with_some_language_3, speech_recognition_with_time_3, speech_recognition_result, translate_to_some_language_2
- IoT — wifi_set, wifi_is_connect, wifi_reconnect, wifi_disconnect, set_cloud_broadcast, set_cloud_broadcast_with_value, when_cloud_broadcast, cloud_broadcast_get_value, get_weather_from_internet, get_air_quality_from_internet, get_sun_time_from_internet, BLOCK_1610527804319, cloud_get_time_data, cloud_read_data
