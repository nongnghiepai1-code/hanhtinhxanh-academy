// Hiệu ứng nổi: chữ "+XP / +hạt" bay lên khi nhận thưởng.
export function floatText(msg: string) {
  if (!msg.trim() || typeof document === 'undefined') return;
  const el = document.createElement('div'); el.textContent = msg; el.className = 'floatfx';
  document.body.appendChild(el); setTimeout(() => el.remove(), 1500);
}
