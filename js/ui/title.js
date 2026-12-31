import { TAU } from '../core/util.js';
import { FOES } from '../data/foes.js';
import { foeSprite, FRAMES } from '../art/foes.js';
import { drawGodias } from '../art/godias.js';
import { drawItem } from '../art/items.js';
import { INK, box, ell, path, line, poly } from '../art/draw.js';

const RUNNERS = ['napoleon', 'slepice', 'toustovac', 'kapitan', 'pyzamak', 'kun', 'alobal', 'opera', 'kosmonaut', 'nudista', 'kouzelnik', 'zlodej', 'martan', 'valec', 'brambora'];
const PEEK = ['babicka', 'ninja', 'vodnik', 'influencerka', 'trpaslik', 'houbar', 'namesicnik', 'ridic', 'uredni', 'kohout', 'basnik', 'hlasny'];

/** Noční ústav: v oknech vykukují pacienti a po trávníku běží Godias za všemi ostatními. */
export class TitleScene {
  constructor(canvas) { this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false }); this.t = 0; this.stars = Array.from({ length: 70 }, () => [Math.random(), Math.random() * 0.5, Math.random() * 1.6 + 0.5]); }

  draw(dt, look) {
    this.t += dt;
    const c = this.c, W = this.cv.width, H = this.cv.height, t = this.t;
    const s = Math.max(W / 1600, H / 900), w = W / s, h = H / s;
    c.setTransform(s, 0, 0, s, 0, 0);
    c.lineJoin = c.lineCap = 'round';
    c.fillStyle = '#1b2340'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#232d52'; c.fillRect(0, h * 0.42, w, h);
    c.fillStyle = '#eef0d8';
    for (const [x, y, r] of this.stars) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.5 + x * 90); c.fillRect(x * w, y * h, r * 2, r * 2); }
    c.globalAlpha = 1;
    const portrait = w < 900, bx = portrait ? w / 2 - 330 : Math.max(w - 860, 560), gy = h - 150;
    ell(c, portrait ? w * 0.8 : w * 0.53, 120, 58, 58, '#f4eebc', 3.5); ell(c, (portrait ? w * 0.8 : w * 0.53) - 14, 108, 9, 8, '#e2d99a', 0); ell(c, (portrait ? w * 0.8 : w * 0.53) + 20, 138, 13, 11, '#e2d99a', 0);

    this.house(c, bx, gy, t);

    c.fillStyle = '#33563f'; c.fillRect(0, gy, w, h - gy);
    c.fillStyle = '#c9b88f'; c.beginPath(); c.moveTo(bx + 355, gy); c.lineTo(bx + 445, gy); c.lineTo(bx + 560, h); c.lineTo(bx + 240, h); c.fill();
    line(c, [0, gy, w, gy], 4);
    for (let x = 20; x < w; x += 74) if (x < bx - 30 || x > bx + 840) { poly(c, [x, gy + 6, x, gy - 58, x + 8, gy - 72, x + 16, gy - 58, x + 16, gy + 6], '#e9eddf', 3); }
    c.save();
    const span = w + 1500, base = h - 44, speed = 165;
    const list = RUNNERS.map((id, i) => ({ id, x: ((t * speed + i * 105) % span) - 170, y: base + (i % 3) * 13 - 8, i }));
    list.sort((a, b) => a.y - b.y);
    const gx = ((t * speed - 190 + span) % span) - 170;
    let drawn = false;
    const godias = () => {
      drawn = true;
      c.save(); c.translate(gx, base + 10); c.scale(1.75, 1.75);
      drawGodias(c, { coat: Math.max(3, look.coat || 0), boots: Math.max(2, look.boots || 0), specs: look.specs, gloves: look.gloves, belt: look.belt, cls: look.cls, walk: t * 13, moving: true, t });
      c.save(); c.translate(26, -46); c.rotate(-0.5 + Math.sin(t * 7) * 0.5); drawItem(c, 'sitka', 22, -8, 74, 0, 0, s * 1.75); c.restore();
      c.restore();
    };
    for (const r of list) {
      if (!drawn && r.y > base + 10) godias();
      const f = Math.floor(t * 9 + r.i * 2) % FRAMES, sp = foeSprite(r.id, f, s * 1.55), hop = Math.abs(Math.sin(t * 9 + r.i)) * 9;
      ell(c, r.x, r.y + 2, 26, 7, 'rgba(10,14,28,.35)', 0);
      c.drawImage(sp.cv, r.x - sp.ax * 1.55, r.y - hop - sp.ay * 1.55, sp.w * 1.55, sp.h * 1.55);
    }
    if (!drawn) godias();
    const talk = Math.floor(t / 3.2), who = list.filter((r) => r.x > 120 && r.x < w - 160)[talk % 5];
    if (who && t % 3.2 < 2.3) {
      const lines = FOES[who.id].lines, txt = lines[talk % lines.length];
      c.font = '800 19px Grandstander'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const tw = c.measureText(txt).width + 26, y = who.y - 158;
      poly(c, [who.x - 7, y + 15, who.x + 7, y + 15, who.x, y + 32], '#fff', 2.6); box(c, who.x - tw / 2, y - 18, tw, 36, 11, '#fff', 2.6);
      c.fillStyle = INK; c.fillText(txt, who.x, y + 2);
    }
    c.restore();
  }

  house(c, x, gy, t) {
    const W = 800, H = 470, top = gy - H;
    poly(c, [x - 26, top + 8, x + 60, top - 74, x + W - 60, top - 74, x + W + 26, top + 8], '#8a3f36', 4);
    for (let i = 0; i < 3; i++) { const cx = x + 150 + i * 250; box(c, cx, top - 122, 38, 66, 2, '#a35a45', 3.5); const q = (t * 0.35 + i * 0.3) % 1; c.globalAlpha = 1 - q; ell(c, cx + 19 + q * 26, top - 132 - q * 58, 11 + q * 17, 9 + q * 12, '#aab3c9', 0); c.globalAlpha = 1; }
    box(c, x, top, W, H, 0, '#d9c98f', 4);
    c.fillStyle = '#c5b378'; c.fillRect(x + 2, gy - 118, W - 4, 116);
    for (const yy of [top + 16, top + 168, top + 318]) line(c, [x, yy, x + W, yy], 3, '#a8965c');
    for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) {
      const wx = x + 46 + q * 124, wy = top + 40 + r * 148, i = r * 6 + q;
      if (r === 2 && (q === 2 || q === 3)) continue;
      const lit = (i * 7 + Math.floor(t / 4 + i * 0.37)) % 4 !== 0;
      box(c, wx, wy, 82, 96, 3, lit ? '#f7dc7a' : '#2b3558', 3.5);
      const cyc = (t * 0.42 + i * 0.618) % 3;
      if (lit && cyc < 1.4) {
        const up = Math.sin(Math.min(1, cyc / 0.35) * Math.PI / 2) * Math.min(1, (1.4 - cyc) / 0.3);
        c.save(); c.beginPath(); c.rect(wx + 2, wy + 2, 78, 92); c.clip();
        const id = PEEK[(i + Math.floor(t * 0.42 / 3 + i * 0.206)) % PEEK.length], sp = foeSprite(id, Math.floor(t * 5) % FRAMES, 1.5);
        c.drawImage(sp.cv, wx + 41 - sp.ax * 1.15, wy + 176 - up * 74 - sp.ay * 1.15, sp.w * 1.15, sp.h * 1.15);
        c.restore();
      }
      line(c, [wx + 41, wy, wx + 41, wy + 96], 3.5); line(c, [wx, wy + 34, wx + 82, wy + 34], 3.5);
      box(c, wx - 6, wy + 95, 94, 9, 2, '#efe6c4', 3);
    }
    box(c, x + 312, gy - 148, 176, 148, 3, '#efe6c4', 4); box(c, x + 326, gy - 132, 70, 132, 2, '#2b3558', 3.5);
    c.save(); c.translate(x + 404, gy); c.transform(1, 0.16, 0, 1, 0, -4); box(c, 0, -128, 62, 132, 2, '#5f8f78', 3.5); ell(c, 50, -62, 4.6, 4.6, '#f0c13a', 2.6); c.restore();
    box(c, x + 236, gy - 224, 328, 64, 7, '#1f4f96', 4); box(c, x + 242, gy - 218, 316, 52, 4, null, 2.4, '#fff');
    c.fillStyle = '#fff'; c.font = '800 23px Grandstander'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Ústav U Veselé kliky', x + 400, gy - 200); c.font = '800 16px Grandstander'; c.fillText('Havlíčkův Brod', x + 400, gy - 178);
    path(c, `M${x + 610} ${top + 280} q14 60 6 188`, null, 6); path(c, `M${x + 610} ${top + 280} q14 60 6 188`, null, 3, '#f7faf9');
    void TAU;
  }
}
