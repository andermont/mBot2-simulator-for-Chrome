# mBot2 Simulator · Block coverage

Inventory taken on 18 December 2026 in the Spanish editor with one variable and one list. Four Wi-Fi blocks appear under AI and IoT and count once in the total. Custom blocks vary by project and are excluded.

**208 of 208 block types have a passing interpreter example.** Each example covers the tested inputs. Menu variants, direct visual parsing and hardware behavior need separate checks.

Run `node test/blocks.cjs --report` to regenerate this file. See the [comparison with beta 0.9.4](COMPARISON.md) for limitations.

| Category | Passing | Types |
|---|---:|---:|
| Audio | 17 | 17 |
| LED | 11 | 11 |
| Display | 13 | 13 |
| Motion sensing | 12 | 12 |
| Sensing | 13 | 13 |
| LAN | 5 | 5 |
| AI | 8 | 8 |
| IoT | 14 | 14 |
| Events | 11 | 11 |
| Control | 14 | 14 |
| Operators | 19 | 19 |
| Variables | 17 | 17 |
| My Blocks | 0 | Project-specific |
| Chassis | 15 | 15 |
| Extension port | 24 | 24 |
| Ultrasonic sensor | 7 | 7 |
| Quad RGB sensor | 12 | 12 |

## Audio

| Block | Status |
|---|---|
| `play_audio_until_3` | Pass |
| `play_audio_3` | Pass |
| `start_record` | Pass |
| `stop_record` | Pass |
| `play_record_until` | Pass |
| `play_record` | Pass |
| `play_music_with_tone_and_note_2` | Pass |
| `play_music_with_note` | Pass |
| `add_audio_speed` | Pass |
| `set_audio_speed` | Pass |
| `get_audio_speed` | Pass |
| `add_volume` | Pass |
| `set_volume` | Pass |
| `get_volume` | Pass |
| `play_buzzer_tone_with_time` | Pass |
| `play_buzzer_tone` | Pass |
| `stop_audio` | Pass |

## LED

| Block | Status |
|---|---|
| `play_led_animation_until` | Pass |
| `show_led` | Pass |
| `move_led` | Pass |
| `led_show_single_with_color_and_time_2` | Pass |
| `led_show_single_with_color_2` | Pass |
| `led_show_single_with_rgb_and_time` | Pass |
| `led_show_single_with_rgb_2` | Pass |
| `add_led_brightness` | Pass |
| `set_led_brightness` | Pass |
| `get_led_brightness` | Pass |
| `led_off_2` | Pass |

## Display

| Block | Status |
|---|---|
| `display_println` | Pass |
| `display_print` | Pass |
| `console_set_font` | Pass |
| `display_label_show_at_somewhere_with_size` | Pass |
| `display_label_show_label_xy_with_size` | Pass |
| `display_line_chart_add_data` | Pass |
| `display_bar_chart_set_interval` | Pass |
| `display_bar_chart_add_data` | Pass |
| `display_table_add_data_at_row_column_2` | Pass |
| `display_set_brush_with_color` | Pass |
| `display_set_brush_with_r_g_b` | Pass |
| `display_rotate_to_2` | Pass |
| `display_clear` | Pass |

## Motion sensing

| Block | Status |
|---|---|
| `follow_mblock_sprite` | Pass |
| `detect_attitude` | Pass |
| `detect_action` | Pass |
| `shaked_value` | Pass |
| `wave_angle` | Pass |
| `wave_speed` | Pass |
| `tilt_degree` | Pass |
| `axis_acceleration` | Pass |
| `axis_angle_speed` | Pass |
| `axis_rotation_angle` | Pass |
| `reset_axis_rotation_angle` | Pass |
| `reset_yaw` | Pass |

## Sensing

| Block | Status |
|---|---|
| `direction_key_press` | Pass |
| `direction_key_count` | Pass |
| `direction_key_count_reset` | Pass |
| `button_press` | Pass |
| `button_count` | Pass |
| `button_count_reset` | Pass |
| `loudness` | Pass |
| `brightness` | Pass |
| `timer_get` | Pass |
| `timer_reset` | Pass |
| `name` | Pass |
| `battery_macaddress_blename_and_so_on` | Pass |
| `makex_mode` | Pass |

## LAN

| Block | Status |
|---|---|
| `set_wifi_broadcast` | Pass |
| `set_wifi_broadcast_with_value` | Pass |
| `wifi_broadcast_when_received_message` | Pass |
| `wifi_broadcast_get_value` | Pass |
| `set_wifi_channels` | Pass |

## AI

| Block | Status |
|---|---|
| `wifi_set` | Pass |
| `wifi_is_connect` | Pass |
| `wifi_reconnect` | Pass |
| `wifi_disconnect` | Pass |
| `speak_with_some_language_3` | Pass |
| `speech_recognition_with_time_3` | Pass |
| `speech_recognition_result` | Pass |
| `translate_to_some_language_2` | Pass |

## IoT

| Block | Status |
|---|---|
| `wifi_set` | Pass |
| `wifi_is_connect` | Pass |
| `wifi_reconnect` | Pass |
| `wifi_disconnect` | Pass |
| `set_cloud_broadcast` | Pass |
| `set_cloud_broadcast_with_value` | Pass |
| `when_cloud_broadcast` | Pass |
| `cloud_broadcast_get_value` | Pass |
| `get_weather_from_internet` | Pass |
| `get_air_quality_from_internet` | Pass |
| `get_sun_time_from_internet` | Pass |
| `BLOCK_1610527804319` | Pass |
| `cloud_get_time_data` | Pass |
| `cloud_read_data` | Pass |

## Events

| Block | Status |
|---|---|
| `when_launch` | Pass |
| `when_direction_key_press` | Pass |
| `when_button_press` | Pass |
| `when_detect_attitude` | Pass |
| `when_detect_action` | Pass |
| `when_sensor_value_bigger_or_smaller_than` | Pass |
| `event_whenflagclicked` | Pass |
| `event_whenkeypressed` | Pass |
| `event_whenbroadcastreceived` | Pass |
| `event_broadcast` | Pass |
| `event_broadcastandwait` | Pass |

## Control

| Block | Status |
|---|---|
| `restart` | Pass |
| `python_insert` | Pass |
| `control_wait` | Pass |
| `control_if` | Pass |
| `control_if_else` | Pass |
| `control_if_repeat_new` | Pass |
| `control_repeat_until` | Pass |
| `control_forever` | Pass |
| `control_for_new` | Pass |
| `control_repeat` | Pass |
| `control_break_new` | Pass |
| `control_continue_new` | Pass |
| `control_wait_until` | Pass |
| `control_stop` | Pass |

## Operators

| Block | Status |
|---|---|
| `operator_casts` | Pass |
| `operator_add` | Pass |
| `operator_subtract` | Pass |
| `operator_multiply` | Pass |
| `operator_divide` | Pass |
| `operator_random` | Pass |
| `operator_gt` | Pass |
| `operator_lt` | Pass |
| `operator_equals` | Pass |
| `operator_and` | Pass |
| `operator_or` | Pass |
| `operator_not` | Pass |
| `operator_join` | Pass |
| `operator_letter_of` | Pass |
| `operator_length` | Pass |
| `operator_contains` | Pass |
| `operator_mod` | Pass |
| `operator_round` | Pass |
| `operator_mathop` | Pass |

## Variables

| Block | Status |
|---|---|
| `data_variable` | Pass |
| `data_setvariableto` | Pass |
| `data_changevariableby` | Pass |
| `data_showvariable` | Pass |
| `data_hidevariable` | Pass |
| `data_listcontents` | Pass |
| `data_addtolist` | Pass |
| `data_deleteoflist` | Pass |
| `data_deletealloflist` | Pass |
| `data_insertatlist` | Pass |
| `data_replaceitemoflist` | Pass |
| `data_itemoflist` | Pass |
| `data_itemnumoflist` | Pass |
| `data_lengthoflist` | Pass |
| `data_listcontainsitem` | Pass |
| `data_showlist` | Pass |
| `data_hidelist` | Pass |

## Chassis

| Block | Status |
|---|---|
| `move_direction_with_time` | Pass |
| `move_direction_with_rpm` | Pass |
| `move_straight_with_cm_and_inch` | Pass |
| `cw_and_ccw_with_angle` | Pass |
| `encoder_motor_set_with_time` | Pass |
| `encoder_motor_set` | Pass |
| `encoder_motor_set_with_time_angle_and_circle` | Pass |
| `encoder_motor_drive_speed2` | Pass |
| `encoder_motor_drive_power` | Pass |
| `encoder_motor_stop` | Pass |
| `encoder_motor_get_speed` | Pass |
| `encoder_motor_get_angle` | Pass |
| `encoder_motor_reset_angle` | Pass |
| `encoder_motor_lock_and_unlock` | Pass |
| `set_para` | Pass |

## Extension port

| Block | Status |
|---|---|
| `motor_set_power_cw` | Pass |
| `motor_add_power_cw` | Pass |
| `motor_driver_power_cw` | Pass |
| `motor_get_power_cw` | Pass |
| `motor_stop_power` | Pass |
| `servo_set_angle` | Pass |
| `servo_add_angle` | Pass |
| `servo_driver` | Pass |
| `servo_get_angle` | Pass |
| `servo_release_angle` | Pass |
| `servo_reset_angle_to_zero` | Pass |
| `led_show` | Pass |
| `led_on_with_color` | Pass |
| `led_on_with_rgb` | Pass |
| `led_move_with_cycle` | Pass |
| `led_off` | Pass |
| `led_add_brightness` | Pass |
| `led_set_brightness` | Pass |
| `led_get_brightness` | Pass |
| `pin_is_high` | Pass |
| `pin_read_digtial` | Pass |
| `pin_use_5V_read_digtial` | Pass |
| `pin_write_digtial` | Pass |
| `pin_set_pwm_with_duty_and_frquency` | Pass |

## Ultrasonic sensor

| Block | Status |
|---|---|
| `mbuild_ultrasonic2_get_distance` | Pass |
| `mbuild_ultrasonic2_out_of_range` | Pass |
| `mbuild_ultrasonic2_set_bri` | Pass |
| `mbuild_ultrasonic2_add_bri` | Pass |
| `mbuild_ultrasonic2_get_bri` | Pass |
| `mbuild_ultrasonic2_off_led` | Pass |
| `mbuild_ultrasonic2_show_emotion` | Pass |

## Quad RGB sensor

| Block | Status |
|---|---|
| `get_sta_with_inputMenu` | Pass |
| `BLOCK_1618397596925` | Pass |
| `BLOCK_1618364921511` | Pass |
| `BLOCK_1618397679204` | Pass |
| `is_line_and_background` | Pass |
| `get_rgb_gray_light` | Pass |
| `get_off_track` | Pass |
| `BLOCK_1618382823173` | Pass |
| `BLOCK_1620904215289` | Pass |
| `BLOCK_1626250042594` | Pass |
| `BLOCK_1663048571053` | Pass |
| `BLOCK_1663048571165` | Pass |
