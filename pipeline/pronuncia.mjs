// Dicionário de pronúncia: o roteiro e a legenda ficam escritos do jeito certo ("GPS", "2,4 GHz"),
// e só o texto que vai pra ElevenLabs troca pelo jeito que se fala ("gê pê ésse", "dois vírgula quatro gigahertz").
//
// O modelo da voz (eleven_multilingual_v2) não aceita fonema nem IPA; só reescrita. Então a troca é feita
// aqui, antes de mandar, e o alinhamento que volta (tempo de cada caractere falado) é remapeado pro texto
// original: a legenda continua mostrando "GPS", no tempo exato em que a voz diz "gê pê ésse".
//
// Fontes das regras, nesta ordem (a de baixo ganha):
//   voice/pronuncia.json          o dicionário do canal
//   "pronuncia": { ... }          no script.json do episódio, pra um caso só dele
// Formato: { "escrito": "falado" }. A chave é exata (maiúscula importa) e só casa palavra inteira.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './common.mjs';

export function loadLexicon(episode) {
  const file = join(ROOT, 'voice', 'pronuncia.json');
  const base = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const lex = { ...base, ...(episode?.pronuncia ?? {}) };
  for (const k of Object.keys(lex)) if (k.startsWith('_')) delete lex[k]; // "_comentário"
  return lex;
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Troca o escrito pelo falado. Devolve o texto falado e os trechos trocados, em posições do texto falado:
 * spans: [{ from, to, orig }]. Não mexe dentro de tags (<break ... />).
 */
export function applyLexicon(text, lex) {
  const keys = Object.keys(lex).sort((a, b) => b.length - a.length);
  if (!keys.length) return { spoken: text, spans: [] };
  const re = new RegExp(`(<[^>]*>)|(?<![\\p{L}\\p{N}])(${keys.map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'gu');
  let spoken = '', last = 0;
  const spans = [];
  for (const m of text.matchAll(re)) {
    spoken += text.slice(last, m.index);
    if (m[1]) spoken += m[1];
    else {
      const from = spoken.length;
      spoken += lex[m[2]];
      spans.push({ from, to: spoken.length, orig: m[2] });
    }
    last = m.index + m[0].length;
  }
  spoken += text.slice(last);
  return { spoken, spans };
}

/**
 * Remapeia o alinhamento do texto falado pro texto escrito: cada trecho trocado volta a ser a palavra
 * original, com o tempo do trecho falado repartido entre as letras dela.
 */
export function remapAlignment(al, spoken, spans) {
  if (!spans.length) return al;
  if (al.characters.join('') !== spoken) {
    console.warn('  aviso: o alinhamento não bate com o texto enviado; a legenda vai mostrar a forma falada');
    return al;
  }
  const out = { characters: [], character_start_times_seconds: [], character_end_times_seconds: [] };
  const S = al.character_start_times_seconds, E = al.character_end_times_seconds;
  let i = 0, k = 0;
  while (i < al.characters.length) {
    const sp = spans[k];
    if (sp && i === sp.from) {
      const t0 = S[sp.from], t1 = E[sp.to - 1], n = sp.orig.length;
      [...sp.orig].forEach((ch, j) => {
        out.characters.push(ch);
        out.character_start_times_seconds.push(t0 + ((t1 - t0) * j) / n);
        out.character_end_times_seconds.push(t0 + ((t1 - t0) * (j + 1)) / n);
      });
      i = sp.to; k++;
      continue;
    }
    out.characters.push(al.characters[i]);
    out.character_start_times_seconds.push(S[i]);
    out.character_end_times_seconds.push(E[i]);
    i++;
  }
  return out;
}
