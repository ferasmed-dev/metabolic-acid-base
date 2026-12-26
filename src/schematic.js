// Schematic: a pH–HCO₃⁻ (Davenport) map with pCO₂ isobars, the normal box and the expected-compensation band,
// with the patient's point moving over it; a gamblegram (cations vs anions) whose anion-gap block grows with
// unmeasured anions; lungs that breathe faster and deeper as they compensate an acidosis (Kussmaul) or slower
// in alkalosis; and a kidney card with what the urine tells (pH, urinary anion gap, urinary chloride).
// Built once per entity and language, then only updated, so every change is eased.
import { stage, set, txt, show, hot, clamp, esc, KIDNEY, KIDNEY_CUT } from './kit.js';

const X0 = 60, X1 = 396, Y0 = 330, Y1 = 34, PH0 = 6.8, PH1 = 7.7, H1 = 45;
const x = (ph) => X0 + (clamp(ph, PH0, PH1) - PH0) / (PH1 - PH0) * (X1 - X0);
const y = (h) => Y0 - clamp(h, 0, H1) / H1 * (Y0 - Y1);
const GX = 444, GW = 54, GB = 330, GS = 1.55;

function build(e, tr) {
  const L = (k) => esc(tr(`schem.${k}`));
  const iso = (p) => {
    const pts = [];
    for (let ph = PH0; ph <= PH1 + 1e-9; ph += 0.02) { const h = 0.03 * p * 10 ** (ph - 6.1); if (h <= H1) pts.push([x(ph), y(h)]); }
    const [lx, ly] = pts[pts.length - 1];
    return `<polyline points="${pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')}" fill="none" stroke="var(--axis)" stroke-width="${p === 40 ? 1.6 : 1}" stroke-dasharray="${p === 40 ? '' : '4 3'}"/>
      <text x="${lx + 4}" y="${ly + 4}" class="small">${p}</text>`;
  };
  const band = [];
  for (let h = 4; h <= 44; h += 1) { const pc = h < 24 ? 1.5 * h + 8 : 40 + 0.7 * (h - 24); band.push(`${x(6.1 + Math.log10(h / (0.03 * pc))).toFixed(1)},${y(h).toFixed(1)}`); }
  const tx = [6.9, 7.1, 7.3, 7.4, 7.5, 7.7].map((v) => `<line x1="${x(v)}" y1="${Y0}" x2="${x(v)}" y2="${Y0 + 4}" stroke="var(--axis)"/><text x="${x(v)}" y="${Y0 + 17}" text-anchor="middle" class="small">${v.toFixed(1)}</text>`).join('');
  const ty = [0, 12, 24, 36].map((v) => `<line x1="${X0 - 4}" y1="${y(v)}" x2="${X0}" y2="${y(v)}" stroke="var(--axis)"/><text x="${X0 - 7}" y="${y(v) + 4}" text-anchor="end" class="small">${v}</text>`).join('');
  const seg = (id, x0) => `<rect data-r="${id}" x="${x0}" y="${GB}" width="${GW}" height="0" rx="3"/><text data-r="${id}T" x="${x0 + GW / 2}" y="${GB}" text-anchor="middle" style="font-size:11px;font-weight:700;fill:var(--ink)"></text>`;
  return `<svg viewBox="0 0 720 420" role="img" aria-label="${L('aria')}">
  <rect x="${x(7.35)}" y="${y(26)}" width="${x(7.45) - x(7.35)}" height="${y(22) - y(26)}" fill="var(--ok)" opacity=".22" stroke="var(--ok)"/>
  <text x="${x(7.4)}" y="${y(26) - 6}" text-anchor="middle" class="small">${L('normal')}</text>
  ${iso(20)}${iso(60)}${iso(40)}
  <polyline points="${band.join(' ')}" fill="none" stroke="var(--s1)" stroke-width="7" opacity=".16" stroke-linecap="round"/>
  <line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="var(--axis)"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1}" stroke="var(--axis)"/>
  ${tx}${ty}
  <text x="${(X0 + X1) / 2}" y="${Y0 + 36}" text-anchor="middle" style="font-size:12px">pH</text>
  <text x="16" y="${(Y0 + Y1) / 2}" text-anchor="middle" transform="rotate(-90 16 ${(Y0 + Y1) / 2})" style="font-size:12px">HCO₃⁻ (mEq/L)</text>
  <text x="${X1}" y="${Y0 + 36}" text-anchor="end" class="small">${L('isobara')} (mmHg): 20 · 40 · 60</text>
  <text x="${X0 + 10}" y="${Y1 + 6}" class="small" style="fill:var(--s1)">— ${L('winter')}</text>
  <circle data-r="halo" cx="${x(7.4)}" cy="${y(24)}" r="16" fill="var(--hot)" opacity=".15"/>
  <circle data-r="pt" cx="${x(7.4)}" cy="${y(24)}" r="8" fill="var(--hot)" stroke="var(--surface)" stroke-width="2.5"/>
  <text data-r="ptT" x="${x(7.4) + 14}" y="${y(24) - 10}" class="val"></text>
  <!-- gamblegram -->
  <text x="${GX + GW / 2}" y="${GB - 140 * GS - 10}" text-anchor="middle" class="small">${L('cationes')}</text>
  <text x="${GX + GW + 12 + GW / 2}" y="${GB - 140 * GS - 10}" text-anchor="middle" class="small">${L('aniones')}</text>
  <rect x="${GX}" y="${GB - 140 * GS}" width="${GW}" height="${140 * GS - 2}" rx="3" fill="var(--cyst)"/>
  <text x="${GX + GW / 2}" y="${GB - 70 * GS + 4}" text-anchor="middle" style="font-size:11px;font-weight:700;fill:var(--ink)">Na⁺ 140</text>
  ${seg('gCl', GX + GW + 12)}${seg('gHc', GX + GW + 12)}${seg('gAg', GX + GW + 12)}
  <text data-r="agT" x="${GX + GW + 6}" y="${GB + 18}" text-anchor="middle" class="small">${L('ag')} = Na − (Cl + HCO₃)</text>
  <!-- lungs -->
  <g data-r="lungs" class="lungs">
    <path d="M632 62C616 60 602 84 598 112C595 134 597 146 604 146C614 144 624 138 634 137C637 132 637 122 636 110V84C636 72 636 64 632 62ZM648 62C664 60 678 84 682 112C685 134 683 146 676 146C668 145 660 140 652 138C646 134 652 124 646 116C643 110 644 98 644 84C644 72 644 64 648 62Z" fill="url(#gLng)" stroke="#9C4A45" stroke-width="1.6" filter="url(#rel)"/>
    <path d="M600 106C612 98 624 96 636 90M603 126C614 118 626 116 636 114M681 118C668 104 656 98 645 92" fill="none" stroke="#9C4A45" stroke-width="1.1"/>
    <path d="M640 34V72L629 85M640 72L651 85M629 85L618 96M629 85L627 108M651 85L663 96M651 85L655 108" fill="none" stroke="#F3E6C4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" filter="url(#rel)"/>
    <path d="M637 40h6M637 46h6M637 52h6M637 58h6M637 64h6" stroke="#B49C6A" stroke-width="1.6"/>
  </g>
  <text data-r="lungT" x="640" y="160" text-anchor="middle" class="small">${L('pulmon')}</text>
  <text data-r="pco2" x="640" y="178" text-anchor="middle" class="val"></text>
  <text data-r="vent" x="640" y="196" text-anchor="middle" class="small is-hot"></text>
  <!-- kidney -->
  <g data-r="kid" transform="translate(642 264) scale(.44)"><path d="${KIDNEY}" fill="url(#gKid)" stroke="#6A201C" stroke-width="3" filter="url(#relB)"/>${KIDNEY_CUT}</g>
  <text data-r="kidT" x="640" y="322" text-anchor="middle" class="small">${L('rinon')}</text>
  <text data-r="k" x="640" y="340" text-anchor="middle" class="val"></text>
  <text data-r="u1" x="640" y="358" text-anchor="middle" class="val"></text>
  <text data-r="u2" x="640" y="376" text-anchor="middle" class="val"></text>
</svg>`;
}

export function drawSchematic(box, e, pt, tr) {
  const R = stage(box, `${e.key}|${tr('schem.aria')}`, () => build(e, tr));
  const g = pt.g;
  const px = x(g.ph), py = y(g.hco3);
  set(R.pt, { cx: px, cy: py }); set(R.halo, { cx: px, cy: py });
  txt(R.ptT, `pH ${g.ph.toFixed(2)}`); set(R.ptT, { x: px + 14, y: py - 12 });
  // gamblegram: Cl⁻, HCO₃⁻ and the gap stacked against Na⁺ 140
  const cl = Math.max(0, g.cl), hc = Math.max(0, g.hco3), ag = Math.max(0, 140 - cl - hc);
  const stack = [['gCl', cl, 'var(--cyst)', `Cl⁻ ${Math.round(cl)}`], ['gHc', hc, 'color-mix(in srgb, var(--s1) 30%, var(--surface))', `HCO₃⁻ ${Math.round(hc)}`], ['gAg', ag, ag > 16 ? 'var(--hot-bg)' : 'var(--grid)', `${tr('schem.ag')} ${Math.round(ag)}`]];
  let from = 0;
  for (const [id, h, fill, lab] of stack) {
    const top = GB - (from + h) * GS;
    set(R[id], { y: top, height: Math.max(0, h * GS - 2), fill });
    txt(R[`${id}T`], h * GS > 15 ? lab : ''); set(R[`${id}T`], { y: top + (h * GS) / 2 + 4 });
    from += h;
  }
  hot(R.gAg, ag > 16); hot(R.agT, ag > 16);
  // lungs: rate and depth follow the respiratory response
  const hyper = g.pco2 < 37, hypo = g.pco2 > 43;
  R.lungs.style.animationDuration = hyper ? `${clamp(1.1 + (g.pco2 - 15) / 22, 1, 2.2).toFixed(2)}s` : hypo ? '5s' : '3.4s';
  R.lungs.classList.toggle('deep', hyper && g.pco2 < 30);
  hot(R.lungs.querySelector('path'), hyper || hypo); hot(R.lungT, hyper || hypo);
  txt(R.pco2, `pCO₂ ${Math.round(g.pco2)}`);
  txt(R.vent, hyper ? tr('schem.hiper') : hypo ? tr('schem.hipo') : '');
  // kidney: what the urine says
  const kidHot = e.group === 'agn' || e.key === 'uremica' || e.group === 'alc';
  hot(R.kid.querySelector('path'), kidHot); hot(R.kidT, kidHot);
  txt(R.k, `K⁺ ${g.k.toFixed(1)}`);
  const alk = g.hco3 > 27;
  txt(R.u1, g.phu != null ? `${tr('schem.phu')} ${g.phu.toFixed(1)}` : '');
  txt(R.u2, alk ? (g.ucl != null ? `${tr('schem.ucl')} ${Math.round(g.ucl)}` : '') : (g.agu != null ? `${tr('schem.agu')} ${Math.round(g.agu)}` : ''));
}
