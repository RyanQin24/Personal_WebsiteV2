// Microphone in channel 0, model playback in channel 1. Only the latter is heard.
const targetRate = 24000;
const packetBytes = 480 * 2; // 20 ms of mono PCM16

class CateAudio extends AudioWorkletProcessor {
  constructor() {
    super();
    this.remaining = sampleRate;
    this.sum = 0;
    this.packet = new DataView(new ArrayBuffer(packetBytes));
    this.offset = 0;
    this.energy = 0;
    this.count = 0;
  }

  process(inputs, outputs) {
    const mic = inputs[0][0];
    const playback = inputs[1][0];
    const out = outputs[0][0];
    if (playback) out.set(playback);

    for (let i = 0; i < out.length; i++) {
      const input = mic ? mic[i] : 0;
      this.energy += input * input + out[i] * out[i];
      this.count++;

      // Average complete and fractional samples across each 24 kHz interval.
      // Carry the remainder across render blocks to avoid drift at 44.1 kHz.
      let ticks = targetRate;
      while (ticks >= this.remaining) {
        const value = (this.sum + input * this.remaining) / sampleRate;
        ticks -= this.remaining;
        this.remaining = sampleRate;
        this.sum = 0;
        this.packet.setInt16(this.offset, Math.max(-32768, Math.min(32767, value * 32768)), true);
        this.offset += 2;
        if (this.offset === packetBytes) {
          const pcm = this.packet.buffer;
          const level = Math.min(1, 4 * Math.sqrt(this.energy / this.count));
          this.port.postMessage({ pcm, level }, [pcm]);
          this.packet = new DataView(new ArrayBuffer(packetBytes));
          this.offset = this.energy = this.count = 0;
        }
      }
      this.sum += ticks * input;
      this.remaining -= ticks;
    }
    return true;
  }
}

registerProcessor("cate-audio", CateAudio);
