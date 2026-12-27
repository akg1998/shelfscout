// Voice search: the user says the product instead of typing it. The phone
// records a few seconds, the ShelfScout service turns the recording into
// text with an AI speech model (see "hear" in backend/worker.js), and the
// text goes into the search. The service does not keep the recording.
//
// Speech models mishear, so nothing here decides what the product is: the
// heard words appear in the search box, and the normal search and the search
// helper work out what was meant.

import { SERVICE_API } from "./service.js";
import { lang } from "./lang.js";

// Voice search needs the service and a browser that can record.
export const canUseVoice = Boolean(SERVICE_API) && Boolean(navigator.mediaDevices?.getUserMedia) && "MediaRecorder" in window;

const LONGEST = 7000; // a recording never runs longer than this (milliseconds)
const PAUSE = 1100;   // after the user spoke, this much silence ends the recording
const LOUD = 0.02;    // sound level (0..1) that counts as speaking

let recorder = null;

// Ends the recording early, for a second tap on the microphone.
export function stopListening() {
  if (recorder?.state === "recording") recorder.stop();
}

// Record until the user pauses and return what they said as text ("" when
// nothing was said). onRecorded is called when the recording ends and the
// wait for the text begins. Errors: the browser's own when the microphone is
// refused (NotAllowedError), or one with the status of a failed request,
// e.g. 429 when the day's share is used up.
export async function listen(onRecorded) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  let sound;
  try {
    sound = await record(stream);
  } finally {
    stream.getTracks().forEach((track) => track.stop()); // switches the microphone off
  }
  if (!sound) return "";
  onRecorded?.();

  const response = await fetch(`${SERVICE_API}/hear`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ audio: await asBase64(sound), lang }),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw Object.assign(new Error("Voice search failed"), { status: response.status });
  return (await response.json()).text || "";
}

// The recording as a sound file, or null when the user said nothing.
function record(stream) {
  return new Promise((resolve, reject) => {
    const parts = [];
    recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
    const ear = watchLevel(stream, stopListening);
    const limit = setTimeout(stopListening, LONGEST);

    recorder.ondataavailable = (event) => parts.push(event.data);
    recorder.onerror = () => reject(new Error("Recording failed"));
    recorder.onstop = () => {
      clearTimeout(limit);
      resolve(ear.close() ? new Blob(parts, { type: recorder.mimeType }) : null);
    };
    recorder.start();
  });
}

// Listens to how loud the microphone is and calls onPause once the user has
// spoken and then been quiet for a moment. close() ends it and says whether
// anything was said. A browser without sound measuring never calls onPause
// and always says yes; the time limit and a second tap still end the recording.
function watchLevel(stream, onPause) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return { close: () => true };

  const context = new Audio();
  const meter = context.createAnalyser();
  context.createMediaStreamSource(stream).connect(meter);
  const samples = new Float32Array(meter.fftSize);
  let spoke = false;
  let quietSince = 0;

  const timer = setInterval(() => {
    meter.getFloatTimeDomainData(samples);
    const level = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
    if (level > LOUD) {
      spoke = true;
      quietSince = 0;
    } else if (spoke) {
      quietSince ||= Date.now();
      if (Date.now() - quietSince > PAUSE) onPause();
    }
  }, 100);

  return {
    close() {
      clearInterval(timer);
      context.close();
      return spoke;
    },
  };
}

// A sound file as base64 text, the form the service takes.
function asBase64(sound) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(new Error("Recording not readable"));
    reader.readAsDataURL(sound);
  });
}
