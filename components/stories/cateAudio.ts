import { resumeForPlayback } from "@/components/audio/audioCompatibility";

const sampleRate = 24000;

export function createCateAudio(
  onChunk: (base64: string) => void,
  onLevel: (level: number) => void,
  onLost: () => void,
) {
  let context: AudioContext | undefined;
  let stream: MediaStream | undefined;
  let processor: AudioWorkletNode | undefined;
  let closed = false;
  let micMuted = false;
  let speakerMuted = false;
  let nextStart = 0;
  const playing = new Set<AudioBufferSourceNode>();

  function interrupt() {
    for (const source of playing) {
      source.stop();
      source.disconnect();
    }
    playing.clear();
    nextStart = 0;
  }

  function close() {
    if (closed) return;
    closed = true;
    interrupt();
    stream?.getTracks().forEach((track) => track.stop());
    if (processor) {
      processor.port.close();
      processor.disconnect();
    }
    if (context && context.state !== "closed") void context.close();
  }

  function lost() {
    if (closed) return;
    close();
    onLost();
  }

  async function start() {
    if (closed || context) throw new Error("Audio session already used.");
    if (!window.AudioContext || !navigator.mediaDevices?.getUserMedia) {
      throw new Error("Microphone access requires HTTPS or localhost.");
    }
    try {
      // Use the device rate for capture. Some browsers cannot connect a
      // microphone to a context running at a different sample rate.
      const audio = new AudioContext({ latencyHint: "interactive" });
      context = audio;
      if (!audio.audioWorklet) throw new Error("AudioWorklet unavailable.");
      await Promise.all([
        resumeForPlayback(audio),
        audio.audioWorklet.addModule("/cate-audio-worklet.js"),
        navigator.mediaDevices.getUserMedia({
          audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
          video: false,
        }).then((input) => {
          // Permission can be granted after Pause or closing Chat.LC.
          if (closed) {
            input.getTracks().forEach((track) => track.stop());
            return;
          }
          stream = input;
          for (const track of input.getAudioTracks()) {
            track.enabled = !micMuted;
            track.onended = lost;
          }
        }),
      ]);
      if (closed || !stream) throw new DOMException("Session ended", "AbortError");

      processor = new AudioWorkletNode(audio, "cate-audio", {
        numberOfInputs: 2,
        channelCount: 1,
        channelCountMode: "explicit",
        outputChannelCount: [1],
      });
      processor.onprocessorerror = lost;
      processor.port.onmessage = ({ data }: MessageEvent<{ pcm: ArrayBuffer; level: number }>) => {
        if (closed) return;
        const pcm = new Uint8Array(data.pcm);
        // Preserve server-side end-of-speech detection even when muted mid-word.
        if (micMuted) pcm.fill(0);
        onChunk(btoa(String.fromCharCode(...pcm)));
        onLevel(data.level);
      };
      audio.createMediaStreamSource(stream).connect(processor, 0, 0);
      processor.connect(audio.destination);
      audio.onstatechange = () => {
        if (audio.state !== "running") lost();
      };
    } catch (error) {
      close();
      throw error;
    }
  }

  function play(base64: string) {
    if (closed || speakerMuted || !context || !processor || !base64) return;
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const pcm = new DataView(bytes.buffer);
    const buffer = context.createBuffer(1, bytes.length / 2, sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = pcm.getInt16(i * 2, true) / 32768;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(processor, 0, 1);
    source.onended = () => {
      source.disconnect();
      playing.delete(source);
    };
    playing.add(source);
    // Only add a small jitter buffer at the start of a new run of audio.
    if (nextStart <= context.currentTime) nextStart = context.currentTime + 0.04;
    source.start(nextStart);
    nextStart += buffer.duration;
  }

  function muteMic(muted: boolean) {
    micMuted = muted;
    stream?.getAudioTracks().forEach((track) => { track.enabled = !muted; });
  }

  function muteSpeaker(muted: boolean) {
    speakerMuted = muted;
    if (muted) interrupt();
  }

  return { start, play, interrupt, muteMic, muteSpeaker, close };
}
