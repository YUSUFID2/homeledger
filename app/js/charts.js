// HomeLedger charts: plain canvas, no library, no network.
//
// Both functions size the canvas to its displayed size (times devicePixelRatio
// for crisp lines) and draw synchronously, so a screenshot always catches the
// finished chart.

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

const FONT = '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export function drawDonut(canvas, items) {
  // items: [{ name, value, color }]. Draws the ring with the total in the middle.
  const { ctx, w, h } = setupCanvas(canvas);
  const total = items.reduce((s, i) => s + i.value, 0);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 4;
  const inner = outer * 0.62;
  ctx.clearRect(0, 0, w, h);
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = '#e8ecef';
    ctx.fill();
  } else {
    let angle = -Math.PI / 2;
    for (const item of items) {
      if (item.value <= 0) continue;
      const sweep = (item.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outer, angle, angle + sweep);
      ctx.closePath();
      ctx.fillStyle = item.color;
      ctx.fill();
      angle += sweep;
    }
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 20px ${FONT}`;
  ctx.fillText(`$${Math.round(total).toLocaleString('en-US')}`, cx, cy - 9);
  ctx.fillStyle = '#64748b';
  ctx.font = `600 11px ${FONT}`;
  ctx.fillText('spent this month', cx, cy + 11);
}

function niceCeil(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const c = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return c * p;
}

export function drawGroupedBars(canvas, rows) {
  // rows: [{ label, income, expense }]. Green bars are income, red are spending.
  const { ctx, w, h } = setupCanvas(canvas);
  const maxVal = Math.max(1, ...rows.flatMap((r) => [r.income, r.expense]));
  const top = niceCeil(maxVal);
  const padL = 54;
  const padR = 8;
  const padT = 24;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  ctx.clearRect(0, 0, w, h);
  ctx.font = `600 11px ${FONT}`;
  for (let i = 0; i <= 4; i += 1) {
    const v = (top / 4) * i;
    const y = padT + plotH - (plotH * i) / 4;
    ctx.strokeStyle = i === 0 ? '#cbd5e1' : '#e8ecef';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`$${Math.round(v).toLocaleString('en-US')}`, padL - 8, y);
  }
  const groupW = plotW / rows.length;
  const barW = Math.min(34, groupW * 0.3);
  rows.forEach((row, i) => {
    const gx = padL + groupW * i + groupW / 2;
    const pairs = [
      [row.income, '#16a34a'],
      [row.expense, '#dc2626'],
    ];
    pairs.forEach(([val, color], j) => {
      const bh = Math.max(0, (val / top) * plotH);
      const x = gx - barW - 3 + j * (barW + 6);
      const y = padT + plotH - bh;
      ctx.fillStyle = color;
      ctx.beginPath();
      if (bh > 4) {
        ctx.moveTo(x, y + bh);
        ctx.lineTo(x, y + 4);
        ctx.quadraticCurveTo(x, y, x + 4, y);
        ctx.lineTo(x + barW - 4, y);
        ctx.quadraticCurveTo(x + barW, y, x + barW, y + 4);
        ctx.lineTo(x + barW, y + bh);
        ctx.closePath();
      } else {
        ctx.rect(x, y, barW, bh);
      }
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`$${Math.round(val).toLocaleString('en-US')}`, x + barW / 2, y - 3);
    });
    ctx.fillStyle = '#64748b';
    ctx.font = `600 12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(row.label, gx, padT + plotH + 8);
  });
}
