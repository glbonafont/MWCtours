#!/usr/bin/env node
/* Genera las locuciones MP3 de narration.json con ElevenLabs (Text to Speech).

   Uso:
     export ELEVENLABS_API_KEY=...            # la clave NO va en el proyecto ni en la web
     node tools/gen-audio.mjs                 # genera solo los MP3 que faltan
     node tools/gen-audio.mjs --force         # regenera todos
     node tools/gen-audio.mjs --lang es,en    # solo esos idiomas
     node tools/gen-audio.mjs --only welcome,ctx-1
     node tools/gen-audio.mjs --dry           # solo cuenta los caracteres, sin llamar a la API

   Salida: audio/<idioma>/<id>.mp3                                                          */
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = n => args.includes(n);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };

const { voice, clips } = JSON.parse(await readFile(join(root, 'narration.json'), 'utf8'));
const langs = (opt('--lang') || 'es,ca,en').split(',');
const only = opt('--only')?.split(',');
const key = process.env.ELEVENLABS_API_KEY;
if (!key && !flag('--dry')){ console.error('Falta la variable ELEVENLABS_API_KEY'); process.exit(1); }

const exists = p => access(p).then(() => true, () => false);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let chars = 0, made = 0, skipped = 0;

for (const [id, texts] of Object.entries(clips)){
  if (only && !only.includes(id)) continue;
  for (const lang of langs){
    const text = texts[lang]; if (!text) continue;
    const out = join(root, 'audio', lang, id + '.mp3');
    if (!flag('--force') && await exists(out)){ skipped++; continue; }
    chars += text.length;
    if (flag('--dry')){ console.log(`[dry] ${lang}/${id}  ${text.length} car.`); continue; }
    for (let attempt = 1; ; attempt++){
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice.id}?output_format=mp3_44100_128`, {
        method: 'POST',
        headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, model_id: voice.model, language_code: lang })
      });
      if (res.ok){
        await mkdir(dirname(out), { recursive: true });
        await writeFile(out, Buffer.from(await res.arrayBuffer()));
        made++; console.log(`ok   ${lang}/${id}  (${text.length} car.)`); break;
      }
      if (res.status === 429 && attempt < 4){ await sleep(2000 * attempt); continue; }
      console.error(`FALLO ${lang}/${id}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
      process.exit(1);
    }
  }
}
console.log(`\nGenerados: ${made} · ya existían: ${skipped} · caracteres facturados: ${chars}`);
