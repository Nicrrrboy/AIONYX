// "Fokus", 25 s bed for the AIONYX agent film. 96 bpm, 4/4, 10 bars (bar = 2.5 s, beat = 0.625 s).
// Original score for the take-one code music engine (engine adapted from anidoodle, Apache-2.0).
// Story beats in beats:  5 cut to wordmark | 6 green dot lands | 7 list starts | 16 chat + groove in
//                        26 morning | 34 end card | 37 CTA click = final chord
import { line } from "/root/.claude/skills/take-one/scripts/music/plan.mjs";

const BPB = 4, BARS = 10;
const L = (t, s, role, v = 0.7, extra = {}) => line(t, s, { role, v, bpb: BPB, ...extra });
const byBar = (role, v, fn, extra = {}) => { const out = []; for (let b = 0; b < BARS; b++) { const s = fn(b); if (s) out.push(...L(b * 4, s, role, v, extra)); } return out; };

//            1 night  2 night   3 build  4 build  5 chat   6 chat   7 chat   8 chat   9 morning 10 end
const CH = ["Am",    "Am",     "F",     "G",     "Am",    "F",     "C",     "G",     "F",      "C"];
const PADV = { Am: "[E3 A3 C4 E4]", F: "[A3 C4 E4 G4]", C: "[E3 G3 B3 D4]", G: "[D3 G3 B3 D4]" };
const ROOT = { Am: ["A1", "E2"], F: ["F1", "C2"], C: ["C2", "G1"], G: ["G1", "D2"] };
const ARP = { Am: "A4 C5 E5 A5", F: "F4 A4 C5 E5", C: "E4 G4 C5 E5", G: "D4 G4 B4 D5" };

export default () => {
  // pad: dark and alone at night, opens up with the groove
  const pad = byBar("accomp", 0.55, (b) => (b === 9 ? `r:1 ${PADV.C}:3` : `${PADV[CH[b]]}:4`), { roll: 0.03 });
  // clock ticks at night (bars 1-2), stop at the cut
  const tick = byBar("drum", 0.5, (b) => (b === 0 ? "C4:1@.7 C4:1@.45 C4:1@.7 C4:1@.45" : b === 1 ? "C4:1@.7 r:3" : null));
  // the dot: a stab on beat 6 (bar 2, beat 3)
  const stab = byBar("inner", 0.7, (b) => (b === 1 ? "r:2 [A3 C4 E4 A4]:2" : b === 9 ? "r:1 [C4 E4 G4 C5]:3" : null), { roll: 0.015 });
  // build: rising eighth arpeggio while the list sorts itself (bars 3-4), quieter echo under the chat
  const arp = byBar("color", 0.55, (b) => {
    if (b < 2 || b > 8) return null; const n = ARP[CH[b]].split(" ");
    const up = n.concat(n.map((x) => x.replace(/(\d)$/, (d) => String(+d + 1))));
    return up.map((x, i) => `${x}:.5@${(0.55 + 0.05 * i).toFixed(2)}`).join(" ");
  }, {});
  // hook over the chat and the morning
  const LEAD = [null, null, null, null,
    "r:1 E5:.5 G5:.5 A5:1.5 G5:.5", "E5:1 C5:.5 D5:.5 E5:2",
    "r:1 G5:.5 A5:.5 B5:1.5 A5:.5", "G5:1 E5:.5 D5:.5 D5:2",
    "r:1 C5:.5 E5:.5 A5:2", null];
  const lead = byBar("melody", 0.68, (b) => LEAD[b]);
  const sub = byBar("bass", 0.8, (b) => (b < 2 ? null : b === 9 ? "r:1 C2:3" : `${ROOT[CH[b]][0]}:3 r:.5 ${ROOT[CH[b]][1]}:.5`));
  // groove from the chat (bar 5) to the end card (bar 9 end); drop out for the last bar, one kick on the click
  const kick = byBar("drum", 0.85, (b) => (b === 1 ? "r:2 C4:1 r:1" : b >= 4 && b <= 8 ? "C4:1 r:1.5 C4:.5@.75 r:1" : b === 9 ? "r:1 C4:1 r:2" : null));
  const snare = byBar("drum", 0.65, (b) => (b >= 4 && b <= 8 ? "r:2 C4:2" : null));
  const hats = byBar("drum", 0.45, (b) => (b >= 2 && b <= 8 ? "C4:.5@.8 C4:.5@.4 C4:.5@.65 C4:.5@.4 C4:.5@.8 C4:.5@.4 C4:.5@.65 C4:.5@.45" : null));
  const harmony = CH.map((n, b) => ({ t: b * 4, name: n }));
  return {
    title: "Fokus (AIONYX bed, 96)", seed: 4211, tail: 1.875, harmony,
    plan: {
      style: "lofi", tempo: 96, meter: "4/4", swing: 0.54, loop: false, phraseBars: 4,
      sections: [
        { id: "night", bars: 2, mood: "wistful", key: "A", mode: "aeolian", melody: ["ostinato"], dyn: [0.45, 0.55] },
        { id: "build", bars: 2, mood: "nostalgic", key: "C", mode: "major", melody: ["arpeggio"], dyn: [0.55, 0.65] },
        { id: "groove", bars: 4, mood: "calm", key: "C", mode: "major", melody: ["hook"], dyn: [0.62, 0.68] },
        { id: "end", bars: 2, mood: "calm", key: "C", mode: "major", melody: ["hook"], dyn: [0.62, 0.6] },
      ],
    },
    parts: [
      { id: "pad", inst: "warmPad", role: "accomp", notes: pad, gainDb: -4, opts: { cut: 1900, attack: 0.5, release: 1.4, spread: 0.7 }, send: 0.35 },
      { id: "stab", inst: "ePiano", role: "inner", notes: stab, gainDb: 1, opts: { width: 0.4 }, send: 0.35 },
      { id: "arp", inst: "softPluck", role: "color", notes: arp, gainDb: -3, opts: { decay: 0.3, bright: 4200, delay: 0.46875, feedback: 0.2, delayMix: 0.18 }, send: 0.25 },
      { id: "lead", inst: "softPluck", role: "melody", notes: lead, gainDb: 3, opts: { decay: 0.45, bright: 5200, delay: 0.46875, feedback: 0.25, delayMix: 0.24 }, send: 0.25 },
      { id: "sub", inst: "sub", role: "bass", notes: sub, gainDb: -7, opts: { cut: 150 } },
      { id: "kick", inst: "kick", role: "drum", notes: kick, gainDb: 0.5, send: 0.08 },
      { id: "snare", inst: "snare", role: "drum", notes: snare, gainDb: 5, send: 0.3 },
      { id: "tick", inst: "hat", role: "drum", notes: tick, opts: { pan: -0.2, crush: 0.3 }, gainDb: 14, send: 0.2 },
      { id: "hat", inst: "hat", role: "drum", notes: hats, opts: { pan: 0.25 }, gainDb: 16, send: 0.1 },
    ],
    fx: { duck: { by: "kick", parts: ["pad"], depth: 0.3, release: 0.24 }, tape: { wowCents: 4, wowHz: 0.4, flutterCents: 1, flutterHz: 6, drive: 1.1 } },
  };
};
