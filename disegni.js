// Pezzi e piccione telecronista, disegnati apposta per questo gioco.
const base = '<rect x="10" y="34" width="25" height="5.5" rx="2"/>';
const FORME = {
  p: '<path d="M17.5 19h10l-1 3c.6 6 2.600 9 5.500 12H13c2.900-3 4.900-6 5.500-12z"/><circle cx="22.500" cy="13.500" r="6"/>' + base,
  r: '<path d="M11.500 8h5.500v4h3V8h5v4h3V8h5.500v9l-4 3.500L31 34H14l1.500-13.500-4-3.500z"/><path class="riga" d="M16 20.500h13"/>' + base,
  n: '<path d="M14 34c-.5-8 7.500-10.500 7-17-2.500 3-5 4.200-8.200 5.200L9 18.600C10 13 13.500 8.500 18.600 7L19.500 3l4.700 3.600C32 9 36 17 34 34z"/><circle class="occhio" cx="19.300" cy="12.600" r="1.500"/><path class="riga" d="M26 11c4 4 5 10 4.500 18"/>' + base,
  b: '<path d="M22.500 9c-6 4.500-8.500 9-8.500 13.200 0 3 1.800 5 4 6.300L15 34h15l-3-5.500c2.200-1.300 4-3.300 4-6.300C31 18 28.500 13.500 22.500 9z"/><circle cx="22.500" cy="7" r="2.800"/><path class="riga" d="M22.500 15.500v8M18.500 19.500h8"/>' + base,
  q: '<path d="M8.500 13.500l5.700 8L16 10l6.500 10L29 10l1.800 11.500 5.700-8L32 34H13z"/><circle cx="8" cy="12" r="2.500"/><circle cx="16" cy="8" r="2.500"/><circle cx="29" cy="8" r="2.500"/><circle cx="37" cy="12" r="2.500"/><path class="riga" d="M14 29h17"/>' + base,
  k: '<path class="croce" d="M22.500 3v10M18.300 6.800h8.400"/><path d="M22.500 15.500c3-6.500 14-5 12.300 3C33.800 23.500 30 27 29.500 34h-14c-.5-7-4.300-10.500-5.300-15.500-1.700-8 9.300-9.500 12.300-3z"/><path class="riga" d="M22.500 16v11M16 29.500h13"/>' + base,
};
export const pezzo = (tipo, colore) => `<svg class="pz ${colore}" viewBox="0 0 45 45" aria-hidden="true">${FORME[tipo]}</svg>`;

export const PICCIONE = `<svg class="piccione" viewBox="0 0 120 120" aria-hidden="true">
<path d="M14 120c0-34 12-46 24-54l44 2c14 10 22 24 22 52z" fill="#8d99b8" stroke="#1b2140" stroke-width="4"/>
<path d="M36 72c8 9 38 10 48 1l4 14c-14 11-44 11-56 0z" fill="#1f9e86" stroke="#1b2140" stroke-width="4" stroke-linejoin="round"/>
<path d="M40 87c12 5 30 5 42 0" fill="none" stroke="#b05bd0" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="60" cy="44" rx="32" ry="33" fill="#aab4cf" stroke="#1b2140" stroke-width="4"/>
<path d="M29 40C28 6 92 6 91 40" fill="none" stroke="#1b2140" stroke-width="6"/>
<rect x="21" y="35" width="13" height="23" rx="6" fill="#e8442e" stroke="#1b2140" stroke-width="4"/>
<rect x="86" y="35" width="13" height="23" rx="6" fill="#e8442e" stroke="#1b2140" stroke-width="4"/>
<circle cx="48" cy="39" r="9.500" fill="#fff" stroke="#1b2140" stroke-width="3.500"/><circle cx="73" cy="39" r="9.500" fill="#fff" stroke="#1b2140" stroke-width="3.500"/>
<circle cx="51" cy="41" r="3.800" fill="#1b2140"/><circle cx="70" cy="37" r="3.800" fill="#1b2140"/>
<path class="becco-giu" d="M51 58h19l-9.500 13z" fill="#d98a00" stroke="#1b2140" stroke-width="3.500" stroke-linejoin="round"/>
<path d="M48 58c4-10 21-10 25 0z" fill="#ffb21c" stroke="#1b2140" stroke-width="3.500" stroke-linejoin="round"/>
<path d="M92 57c2 14-7 18-14 18" fill="none" stroke="#1b2140" stroke-width="3.500"/><circle cx="77" cy="75" r="5" fill="#1b2140"/>
</svg>`;
