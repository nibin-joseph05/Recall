use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter, State};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AudioDevice {
    pub id: String,
    pub name: String,
    pub kind: String,
}

pub struct AudioStream(pub cpal::Stream);
unsafe impl Send for AudioStream {}
unsafe impl Sync for AudioStream {}

pub struct CaptureState {
    stream: Mutex<Option<AudioStream>>,
    buffer: Arc<Mutex<Vec<f32>>>,
    sample_rate: Arc<Mutex<u32>>,
}

impl Default for CaptureState {
    fn default() -> Self {
        Self {
            stream: Mutex::new(None),
            buffer: Arc::new(Mutex::new(Vec::new())),
            sample_rate: Arc::new(Mutex::new(16000)),
        }
    }
}

#[tauri::command]
pub fn get_audio_devices() -> Vec<AudioDevice> {
    let host = cpal::default_host();
    let mut devices = vec![AudioDevice {
        id: "default_mic".into(),
        name: "Default Microphone".into(),
        kind: "input".into(),
    }];

    if let Ok(output_devices) = host.output_devices() {
        for device in output_devices {
            if let Ok(name) = device.name() {
                devices.push(AudioDevice {
                    id: format!("loopback_{name}"),
                    name: format!("{name} (System Audio)"),
                    kind: "loopback".into(),
                });
            }
        }
    }

    devices
}

fn encode_wav(samples: &[f32], sample_rate: u32, channels: u16) -> Vec<u8> {
    let num_samples = samples.len() as u32;
    let data_size = num_samples * 2;
    let chunk_size = 36 + data_size;

    let mut wav = Vec::with_capacity((44 + data_size) as usize);
    wav.extend_from_slice(b"RIFF");
    wav.extend_from_slice(&chunk_size.to_le_bytes());
    wav.extend_from_slice(b"WAVE");
    wav.extend_from_slice(b"fmt ");
    wav.extend_from_slice(&16u32.to_le_bytes());
    wav.extend_from_slice(&1u16.to_le_bytes());
    wav.extend_from_slice(&channels.to_le_bytes());
    wav.extend_from_slice(&sample_rate.to_le_bytes());
    let byte_rate = sample_rate * u32::from(channels) * 2;
    wav.extend_from_slice(&byte_rate.to_le_bytes());
    let block_align: u16 = channels * 2;
    wav.extend_from_slice(&block_align.to_le_bytes());
    wav.extend_from_slice(&16u16.to_le_bytes());
    wav.extend_from_slice(b"data");
    wav.extend_from_slice(&data_size.to_le_bytes());

    for &sample in samples {
        let clamped = sample.clamp(-1.0, 1.0);
        let pcm = (clamped * 32767.0) as i16;
        wav.extend_from_slice(&pcm.to_le_bytes());
    }

    wav
}

fn resample(samples: &[f32], from_rate: u32, to_rate: u32) -> Vec<f32> {
    if from_rate == to_rate {
        return samples.to_vec();
    }
    let ratio = from_rate as f64 / to_rate as f64;
    let new_len = (samples.len() as f64 / ratio) as usize;
    (0..new_len)
        .map(|i| {
            let src_idx = (i as f64 * ratio) as usize;
            samples.get(src_idx).copied().unwrap_or(0.0)
        })
        .collect()
}

#[tauri::command]
pub fn start_capture(
    source: String,
    state: State<'_, CaptureState>,
    app: AppHandle,
) -> Result<(), String> {
    let host = cpal::default_host();

    let (device, config, use_loopback) = if source.starts_with("loopback_") {
        let target_name = source.trim_start_matches("loopback_");
        let device = host
            .output_devices()
            .map_err(|e| e.to_string())?
            .find(|d| d.name().map(|n| n == target_name).unwrap_or(false))
            .or_else(|| host.default_output_device())
            .ok_or("No output device found")?;

        let config = device
            .default_output_config()
            .map_err(|e| e.to_string())?;
        (device, config, true)
    } else {
        let device = host
            .default_input_device()
            .ok_or("No input device found")?;
        let config = device
            .default_input_config()
            .map_err(|e| e.to_string())?;
        (device, config, false)
    };

    let native_rate = config.sample_rate().0;
    let target_rate: u32 = 16000;
    let channels = config.channels();

    {
        let mut sr = state.sample_rate.lock().unwrap();
        *sr = target_rate;
    }
    {
        let mut buf = state.buffer.lock().unwrap();
        buf.clear();
    }

    let buffer = Arc::clone(&state.buffer);
    let buffer_threshold = (native_rate * 5) as usize;
    let app_handle = app.clone();

    let err_fn = |err| eprintln!("[audio] stream error: {err}");

    let build_stream = |device: &cpal::Device,
                        config: cpal::SupportedStreamConfig,
                        buffer: Arc<Mutex<Vec<f32>>>,
                        app_handle: AppHandle,
                        loopback: bool|
     -> Result<cpal::Stream, String> {
        let sample_format = config.sample_format();
        let stream_config: cpal::StreamConfig = config.into();

        let callback = {
            let buffer = Arc::clone(&buffer);
            let app = app_handle.clone();

            move |data: &[f32]| {
                let mono: Vec<f32> = if channels > 1 {
                    data.chunks(channels as usize)
                        .map(|c| c.iter().sum::<f32>() / c.len() as f32)
                        .collect()
                } else {
                    data.to_vec()
                };

                let mut buf = buffer.lock().unwrap();
                buf.extend_from_slice(&mono);

                if buf.len() >= buffer_threshold {
                    let chunk = buf.drain(..).collect::<Vec<f32>>();
                    drop(buf);

                    let resampled = resample(&chunk, native_rate, target_rate);
                    let wav = encode_wav(&resampled, target_rate, 1);
                    let b64 = base64::Engine::encode(
                        &base64::engine::general_purpose::STANDARD,
                        &wav,
                    );

                    let speaker = if loopback { "Meeting" } else { "You" };
                    let _ = app.emit(
                        "audio_chunk",
                        serde_json::json!({ "data": b64, "speaker": speaker }),
                    );
                } else {
                    drop(buf);
                }
            }
        };

        match sample_format {
            cpal::SampleFormat::F32 => {
                if loopback {
                    device
                        .build_input_stream(
                            &stream_config,
                            move |data: &[f32], _: &_| callback(data),
                            err_fn,
                            None,
                        )
                        .map_err(|e| e.to_string())
                } else {
                    device
                        .build_input_stream(
                            &stream_config,
                            move |data: &[f32], _: &_| callback(data),
                            err_fn,
                            None,
                        )
                        .map_err(|e| e.to_string())
                }
            }
            cpal::SampleFormat::I16 => {
                let callback_i16 = {
                    let buffer = Arc::clone(&buffer);
                    let app = app_handle;
                    move |data: &[i16]| {
                        let f32_data: Vec<f32> =
                            data.iter().map(|&s| s as f32 / 32768.0).collect();
                        let mono: Vec<f32> = if channels > 1 {
                            f32_data
                                .chunks(channels as usize)
                                .map(|c| c.iter().sum::<f32>() / c.len() as f32)
                                .collect()
                        } else {
                            f32_data
                        };

                        let mut buf = buffer.lock().unwrap();
                        buf.extend_from_slice(&mono);

                        if buf.len() >= buffer_threshold {
                            let chunk = buf.drain(..).collect::<Vec<f32>>();
                            drop(buf);

                            let resampled = resample(&chunk, native_rate, target_rate);
                            let wav = encode_wav(&resampled, target_rate, 1);
                            let b64 = base64::Engine::encode(
                                &base64::engine::general_purpose::STANDARD,
                                &wav,
                            );
                            let speaker = if loopback { "Meeting" } else { "You" };
                            let _ = app.emit(
                                "audio_chunk",
                                serde_json::json!({ "data": b64, "speaker": speaker }),
                            );
                        } else {
                            drop(buf);
                        }
                    }
                };
                device
                    .build_input_stream(
                        &stream_config,
                        move |data: &[i16], _: &_| callback_i16(data),
                        err_fn,
                        None,
                    )
                    .map_err(|e| e.to_string())
            }
            _ => Err("Unsupported sample format".into()),
        }
    };

    let stream = build_stream(&device, config, buffer, app_handle, use_loopback)?;
    stream.play().map_err(|e| e.to_string())?;

    let mut lock = state.stream.lock().unwrap();
    *lock = Some(AudioStream(stream));

    Ok(())
}

#[tauri::command]
pub fn stop_capture(state: State<'_, CaptureState>) -> Result<(), String> {
    let mut lock = state.stream.lock().unwrap();
    if let Some(AudioStream(stream)) = lock.take() {
        drop(stream);
    }
    let mut buf = state.buffer.lock().unwrap();
    buf.clear();
    Ok(())
}
