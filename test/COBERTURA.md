# mBot2 Simulator · Cobertura de mBot2

Inventario del 18 de diciembre de 2026 en mBlock en español. Se revisaron las 17 categorías del proyecto vacío, una variable y una lista. Las cuatro operaciones Wi-Fi de IA e IoT cuentan una sola vez. Los bloques personalizados dependen de cada proyecto y se excluyen del total.

**171 de 208 tipos tienen un caso con resultado comprobado en el intérprete.** El resto requiere trabajo. Un acierto valida el caso indicado por la prueba, no todas las opciones, el firmware ni la extensión instalada.

Los tonos se prueban registrando las órdenes de inicio y parada en un reloj simulado, sin emitir audio. El resto se sondea con el identificador de bloque y sin parámetros. «Sin traducción» y «Evento no admitido» indican un rechazo de esa ruta. «Requiere parámetros» y «Sin validar» necesitan ejemplos completos. Los nombres se muestran sin el prefijo del dispositivo.

Para actualizar este informe desde la carpeta del proyecto, ejecuta `node test/bloques.cjs --informe`. Los casos están en `test/casos.js` y `test/educativos.js`. Consulta las [limitaciones por tipo y la comparativa pública](COMPARATIVA.md).

| Categoría | Casos correctos | Tipos |
|---|---:|---:|
| Audio | 3 | 17 |
| LED | 11 | 11 |
| Pantalla | 13 | 13 |
| Detección de movimiento | 12 | 12 |
| Detección | 13 | 13 |
| LAN | 0 | 5 |
| IA | 0 | 8 |
| IoT | 0 | 14 |
| Eventos | 11 | 11 |
| Control | 14 | 14 |
| Operadores | 19 | 19 |
| Variables | 17 | 17 |
| Mis bloques | 0 | Dinámicos |
| Chasis | 15 | 15 |
| Puerto de extensión | 24 | 24 |
| Ultrasonidos | 7 | 7 |
| Sensor cuádruple RGB | 12 | 12 |

## Audio

| Bloque | Estado |
|---|---|
| `play_audio_until_3` | Sin traducción |
| `play_audio_3` | Sin traducción |
| `start_record` | Sin traducción |
| `stop_record` | Sin traducción |
| `play_record_until` | Sin traducción |
| `play_record` | Sin traducción |
| `play_music_with_tone_and_note_2` | Sin traducción |
| `play_music_with_note` | Sin traducción |
| `add_audio_speed` | Sin traducción |
| `set_audio_speed` | Sin traducción |
| `get_audio_speed` | Sin traducción |
| `add_volume` | Sin traducción |
| `set_volume` | Sin traducción |
| `get_volume` | Sin traducción |
| `play_buzzer_tone_with_time` | Caso correcto |
| `play_buzzer_tone` | Caso correcto |
| `stop_audio` | Caso correcto |

## LED

| Bloque | Estado |
|---|---|
| `play_led_animation_until` | Caso correcto |
| `show_led` | Caso correcto |
| `move_led` | Caso correcto |
| `led_show_single_with_color_and_time_2` | Caso correcto |
| `led_show_single_with_color_2` | Caso correcto |
| `led_show_single_with_rgb_and_time` | Caso correcto |
| `led_show_single_with_rgb_2` | Caso correcto |
| `add_led_brightness` | Caso correcto |
| `set_led_brightness` | Caso correcto |
| `get_led_brightness` | Caso correcto |
| `led_off_2` | Caso correcto |

## Pantalla

| Bloque | Estado |
|---|---|
| `display_println` | Caso correcto |
| `display_print` | Caso correcto |
| `console_set_font` | Caso correcto |
| `display_label_show_at_somewhere_with_size` | Caso correcto |
| `display_label_show_label_xy_with_size` | Caso correcto |
| `display_line_chart_add_data` | Caso correcto |
| `display_bar_chart_set_interval` | Caso correcto |
| `display_bar_chart_add_data` | Caso correcto |
| `display_table_add_data_at_row_column_2` | Caso correcto |
| `display_set_brush_with_color` | Caso correcto |
| `display_set_brush_with_r_g_b` | Caso correcto |
| `display_rotate_to_2` | Caso correcto |
| `display_clear` | Caso correcto |

## Detección de movimiento

| Bloque | Estado |
|---|---|
| `follow_mblock_sprite` | Caso correcto |
| `detect_attitude` | Caso correcto |
| `detect_action` | Caso correcto |
| `shaked_value` | Caso correcto |
| `wave_angle` | Caso correcto |
| `wave_speed` | Caso correcto |
| `tilt_degree` | Caso correcto |
| `axis_acceleration` | Caso correcto |
| `axis_angle_speed` | Caso correcto |
| `axis_rotation_angle` | Caso correcto |
| `reset_axis_rotation_angle` | Caso correcto |
| `reset_yaw` | Caso correcto |

## Detección

| Bloque | Estado |
|---|---|
| `direction_key_press` | Caso correcto |
| `direction_key_count` | Caso correcto |
| `direction_key_count_reset` | Caso correcto |
| `button_press` | Caso correcto |
| `button_count` | Caso correcto |
| `button_count_reset` | Caso correcto |
| `loudness` | Caso correcto |
| `brightness` | Caso correcto |
| `timer_get` | Caso correcto |
| `timer_reset` | Caso correcto |
| `name` | Caso correcto |
| `battery_macaddress_blename_and_so_on` | Caso correcto |
| `makex_mode` | Caso correcto |

## LAN

| Bloque | Estado |
|---|---|
| `set_wifi_broadcast` | Sin traducción |
| `set_wifi_broadcast_with_value` | Sin traducción |
| `wifi_broadcast_when_received_message` | Evento no admitido |
| `wifi_broadcast_get_value` | Sin traducción |
| `set_wifi_channels` | Sin traducción |

## IA

| Bloque | Estado |
|---|---|
| `wifi_set` | Sin traducción |
| `wifi_is_connect` | Sin traducción |
| `wifi_reconnect` | Sin traducción |
| `wifi_disconnect` | Sin traducción |
| `speak_with_some_language_3` | Sin traducción |
| `speech_recognition_with_time_3` | Sin traducción |
| `speech_recognition_result` | Sin traducción |
| `translate_to_some_language_2` | Sin traducción |

## IoT

| Bloque | Estado |
|---|---|
| `wifi_set` | Sin traducción |
| `wifi_is_connect` | Sin traducción |
| `wifi_reconnect` | Sin traducción |
| `wifi_disconnect` | Sin traducción |
| `set_cloud_broadcast` | Sin traducción |
| `set_cloud_broadcast_with_value` | Sin traducción |
| `when_cloud_broadcast` | Evento no admitido |
| `cloud_broadcast_get_value` | Sin traducción |
| `get_weather_from_internet` | Sin traducción |
| `get_air_quality_from_internet` | Sin traducción |
| `get_sun_time_from_internet` | Sin traducción |
| `BLOCK_1610527804319` | Sin traducción |
| `cloud_get_time_data` | Sin traducción |
| `cloud_read_data` | Sin traducción |

## Eventos

| Bloque | Estado |
|---|---|
| `when_launch` | Caso correcto |
| `when_direction_key_press` | Caso correcto |
| `when_button_press` | Caso correcto |
| `when_detect_attitude` | Caso correcto |
| `when_detect_action` | Caso correcto |
| `when_sensor_value_bigger_or_smaller_than` | Caso correcto |
| `event_whenflagclicked` | Caso correcto |
| `event_whenkeypressed` | Caso correcto |
| `event_whenbroadcastreceived` | Caso correcto |
| `event_broadcast` | Caso correcto |
| `event_broadcastandwait` | Caso correcto |

## Control

| Bloque | Estado |
|---|---|
| `restart` | Caso correcto |
| `python_insert` | Caso correcto |
| `control_wait` | Caso correcto |
| `control_if` | Caso correcto |
| `control_if_else` | Caso correcto |
| `control_if_repeat_new` | Caso correcto |
| `control_repeat_until` | Caso correcto |
| `control_forever` | Caso correcto |
| `control_for_new` | Caso correcto |
| `control_repeat` | Caso correcto |
| `control_break_new` | Caso correcto |
| `control_continue_new` | Caso correcto |
| `control_wait_until` | Caso correcto |
| `control_stop` | Caso correcto |

## Operadores

| Bloque | Estado |
|---|---|
| `operator_casts` | Caso correcto |
| `operator_add` | Caso correcto |
| `operator_subtract` | Caso correcto |
| `operator_multiply` | Caso correcto |
| `operator_divide` | Caso correcto |
| `operator_random` | Caso correcto |
| `operator_gt` | Caso correcto |
| `operator_lt` | Caso correcto |
| `operator_equals` | Caso correcto |
| `operator_and` | Caso correcto |
| `operator_or` | Caso correcto |
| `operator_not` | Caso correcto |
| `operator_join` | Caso correcto |
| `operator_letter_of` | Caso correcto |
| `operator_length` | Caso correcto |
| `operator_contains` | Caso correcto |
| `operator_mod` | Caso correcto |
| `operator_round` | Caso correcto |
| `operator_mathop` | Caso correcto |

## Variables

| Bloque | Estado |
|---|---|
| `data_variable` | Caso correcto |
| `data_setvariableto` | Caso correcto |
| `data_changevariableby` | Caso correcto |
| `data_showvariable` | Caso correcto |
| `data_hidevariable` | Caso correcto |
| `data_listcontents` | Caso correcto |
| `data_addtolist` | Caso correcto |
| `data_deleteoflist` | Caso correcto |
| `data_deletealloflist` | Caso correcto |
| `data_insertatlist` | Caso correcto |
| `data_replaceitemoflist` | Caso correcto |
| `data_itemoflist` | Caso correcto |
| `data_itemnumoflist` | Caso correcto |
| `data_lengthoflist` | Caso correcto |
| `data_listcontainsitem` | Caso correcto |
| `data_showlist` | Caso correcto |
| `data_hidelist` | Caso correcto |

## Chasis

| Bloque | Estado |
|---|---|
| `move_direction_with_time` | Caso correcto |
| `move_direction_with_rpm` | Caso correcto |
| `move_straight_with_cm_and_inch` | Caso correcto |
| `cw_and_ccw_with_angle` | Caso correcto |
| `encoder_motor_set_with_time` | Caso correcto |
| `encoder_motor_set` | Caso correcto |
| `encoder_motor_set_with_time_angle_and_circle` | Caso correcto |
| `encoder_motor_drive_speed2` | Caso correcto |
| `encoder_motor_drive_power` | Caso correcto |
| `encoder_motor_stop` | Caso correcto |
| `encoder_motor_get_speed` | Caso correcto |
| `encoder_motor_get_angle` | Caso correcto |
| `encoder_motor_reset_angle` | Caso correcto |
| `encoder_motor_lock_and_unlock` | Caso correcto |
| `set_para` | Caso correcto |

## Puerto de extensión

| Bloque | Estado |
|---|---|
| `motor_set_power_cw` | Caso correcto |
| `motor_add_power_cw` | Caso correcto |
| `motor_driver_power_cw` | Caso correcto |
| `motor_get_power_cw` | Caso correcto |
| `motor_stop_power` | Caso correcto |
| `servo_set_angle` | Caso correcto |
| `servo_add_angle` | Caso correcto |
| `servo_driver` | Caso correcto |
| `servo_get_angle` | Caso correcto |
| `servo_release_angle` | Caso correcto |
| `servo_reset_angle_to_zero` | Caso correcto |
| `led_show` | Caso correcto |
| `led_on_with_color` | Caso correcto |
| `led_on_with_rgb` | Caso correcto |
| `led_move_with_cycle` | Caso correcto |
| `led_off` | Caso correcto |
| `led_add_brightness` | Caso correcto |
| `led_set_brightness` | Caso correcto |
| `led_get_brightness` | Caso correcto |
| `pin_is_high` | Caso correcto |
| `pin_read_digtial` | Caso correcto |
| `pin_use_5V_read_digtial` | Caso correcto |
| `pin_write_digtial` | Caso correcto |
| `pin_set_pwm_with_duty_and_frquency` | Caso correcto |

## Ultrasonidos

| Bloque | Estado |
|---|---|
| `mbuild_ultrasonic2_get_distance` | Caso correcto |
| `mbuild_ultrasonic2_out_of_range` | Caso correcto |
| `mbuild_ultrasonic2_set_bri` | Caso correcto |
| `mbuild_ultrasonic2_add_bri` | Caso correcto |
| `mbuild_ultrasonic2_get_bri` | Caso correcto |
| `mbuild_ultrasonic2_off_led` | Caso correcto |
| `mbuild_ultrasonic2_show_emotion` | Caso correcto |

## Sensor cuádruple RGB

| Bloque | Estado |
|---|---|
| `get_sta_with_inputMenu` | Caso correcto |
| `BLOCK_1618397596925` | Caso correcto |
| `BLOCK_1618364921511` | Caso correcto |
| `BLOCK_1618397679204` | Caso correcto |
| `is_line_and_background` | Caso correcto |
| `get_rgb_gray_light` | Caso correcto |
| `get_off_track` | Caso correcto |
| `BLOCK_1618382823173` | Caso correcto |
| `BLOCK_1620904215289` | Caso correcto |
| `BLOCK_1626250042594` | Caso correcto |
| `BLOCK_1663048571053` | Caso correcto |
| `BLOCK_1663048571165` | Caso correcto |
