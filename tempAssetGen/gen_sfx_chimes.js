const fs = require('fs'); const path = require('path');
const audio = require('C:/Users/fhani/BrewSightAR/.agents/skills/build-sfx/tools');
const OUT = 'C:/Users/fhani/BrewSightAR/Assets/GeneratedSFX';
fs.mkdirSync(OUT, { recursive: true });
const SR = audio.SAMPLE_RATE;
function chime(notes, spacing, dur) {
  const out = new Float32Array(Math.floor(dur * SR));
  notes.forEach((n, i) => {
    const b = audio.synth_voices.bell(n, 0.9, 110, 240);
    audio.addInto(out, b, Math.floor(i * spacing * SR), 0.7 - i * 0.05);
  });
  return audio.mix_bus.applyFx(out, { hpf: 180, reverb: 'smallRoom', gain: 0.7 });
}
const defs = {
  chime_bloom: [[72], 0, 1.4],
  chime_pour1: [[76], 0, 1.4],
  chime_pour2: [[79], 0, 1.4],
  chime_finish: [[72, 76, 79, 84], 0.14, 1.9],
};
for (const k of Object.keys(defs)) {
  const [notes, sp, dur] = defs[k];
  const buf = chime(notes, sp, dur);
  audio.removeDC && audio.removeDC(buf);
  audio.fadeOut(buf, 0.01);
  audio.mix_bus.masterChain(buf, { normalize: 'peak' });
  audio.WavBuilder.write(buf, path.join(OUT, k + '.wav'));
  console.log('wrote', k);
}
