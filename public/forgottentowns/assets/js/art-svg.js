// Hand-drawn art for the Map Room v2: layered, lit SVG "3D" icons (64x64) and engraved ships (120x100). No images, no filters.
// Light comes from the top-left everywhere. Gradients are shared and defined once.
const SH = '<ellipse cx="32" cy="57.5" rx="21" ry="4" fill="url(#a-sh)"/>';
const dot = (x, y, r = 1.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".7"/>`;
const spokes = (cx, cy, r, n, col, w) => Array.from({ length: n }, (_, i) => { const a = Math.PI * i / n; return `<path d="M${(cx - r * Math.cos(a)).toFixed(1)} ${(cy - r * Math.sin(a)).toFixed(1)}L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; }).join('');

const GRADS = `
<linearGradient id="a-steel" x1="0" x2="1"><stop offset="0" stop-color="#d6deec"/><stop offset=".45" stop-color="#8592ae"/><stop offset="1" stop-color="#2d3858"/></linearGradient>
<linearGradient id="a-steelv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cde0"/><stop offset=".5" stop-color="#6b7896"/><stop offset="1" stop-color="#2a3452"/></linearGradient>
<linearGradient id="a-darkv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a7596"/><stop offset=".35" stop-color="#2f3752"/><stop offset="1" stop-color="#10142a"/></linearGradient>
<linearGradient id="a-dark" x1="0" x2="1"><stop offset="0" stop-color="#5b6382"/><stop offset=".5" stop-color="#262c46"/><stop offset="1" stop-color="#0c0f1f"/></linearGradient>
<linearGradient id="a-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4c2"/><stop offset=".45" stop-color="#ebba40"/><stop offset="1" stop-color="#94640f"/></linearGradient>
<linearGradient id="a-brick" x1="0" x2="1"><stop offset="0" stop-color="#e9a07c"/><stop offset=".5" stop-color="#b44f31"/><stop offset="1" stop-color="#62230f"/></linearGradient>
<linearGradient id="a-wood" x1="0" x2="1"><stop offset="0" stop-color="#e0b078"/><stop offset=".5" stop-color="#97622f"/><stop offset="1" stop-color="#4c2e13"/></linearGradient>
<linearGradient id="a-cream" x1="0" x2="1"><stop offset="0" stop-color="#fffef5"/><stop offset=".55" stop-color="#efe2bd"/><stop offset="1" stop-color="#b9a572"/></linearGradient>
<linearGradient id="a-creamv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf0"/><stop offset="1" stop-color="#d9c898"/></linearGradient>
<linearGradient id="a-white" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#ebe8de"/><stop offset="1" stop-color="#8f96a8"/></linearGradient>
<linearGradient id="a-red" x1="0" x2="1"><stop offset="0" stop-color="#f58468"/><stop offset=".5" stop-color="#c63f27"/><stop offset="1" stop-color="#701609"/></linearGradient>
<linearGradient id="a-stone" x1="0" x2="1"><stop offset="0" stop-color="#e2e0d8"/><stop offset=".5" stop-color="#a1a19e"/><stop offset="1" stop-color="#5a5c68"/></linearGradient>
<linearGradient id="a-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a5290"/><stop offset=".5" stop-color="#1a2b5a"/><stop offset="1" stop-color="#0a1330"/></linearGradient>
<linearGradient id="a-sail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffbe9"/><stop offset=".6" stop-color="#eadcb2"/><stop offset="1" stop-color="#bfa974"/></linearGradient>
<linearGradient id="a-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc0ee"/><stop offset="1" stop-color="#3568a8"/></linearGradient>
<radialGradient id="a-coal" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7a8096"/><stop offset=".5" stop-color="#1f2336"/><stop offset="1" stop-color="#07090f"/></radialGradient>
<radialGradient id="a-sh"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<radialGradient id="a-glow"><stop offset="0" stop-color="#fff6c4"/><stop offset=".55" stop-color="#f6c64a"/><stop offset="1" stop-color="#e09a1a" stop-opacity="0"/></radialGradient>
<radialGradient id="a-lamp"><stop offset="0" stop-color="#fffbe0"/><stop offset=".6" stop-color="#fbd45a"/><stop offset="1" stop-color="#d9901a"/></radialGradient>
<linearGradient id="a-fold" x1="0" y1="0" x2="1" y2="0" spreadMethod="repeat" gradientTransform="scale(.34 1)"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".5" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
<pattern id="a-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V3" stroke="#4d3a1e" stroke-width=".55" opacity=".42"/></pattern>`;

export const ICON_SYMBOLS = {
  minecart: `${SH}<rect x="4" y="55.5" width="56" height="2.6" rx="1.2" fill="url(#a-steel)"/>
<path d="M10 27 L54 27 L49 49 L15 49 Z" fill="url(#a-steel)"/><path d="M10 27 L15 49" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>
<path d="M12.2 35 L51.8 35 L51 38.2 L13 38.2Z" fill="url(#a-brass)"/>
<ellipse cx="32" cy="27" rx="22.5" ry="5.2" fill="url(#a-brass)"/><ellipse cx="32" cy="27.6" rx="19.5" ry="3.7" fill="#12141e"/>
<circle cx="22" cy="25.6" r="3.3" fill="url(#a-coal)"/><circle cx="30" cy="24.4" r="3.8" fill="url(#a-coal)"/><circle cx="39" cy="25.4" r="3.4" fill="url(#a-coal)"/><circle cx="46" cy="26.4" r="2.6" fill="url(#a-coal)"/>${dot(28.8, 23.2)}${dot(21, 24.6, 1)}${dot(38, 24.4, 1)}
<circle cx="16" cy="42" r="1.1" fill="#e8eefa"/><circle cx="32" cy="42" r="1.1" fill="#e8eefa"/><circle cx="48" cy="42" r="1.1" fill="#e8eefa"/>
<circle cx="21" cy="51.5" r="6" fill="url(#a-dark)" stroke="url(#a-brass)" stroke-width="1.4"/><circle cx="43" cy="51.5" r="6" fill="url(#a-dark)" stroke="url(#a-brass)" stroke-width="1.4"/><circle cx="21" cy="51.5" r="2" fill="url(#a-brass)"/><circle cx="43" cy="51.5" r="2" fill="url(#a-brass)"/>`,
  locomotive: `${SH}<rect x="3" y="55.5" width="58" height="2.4" rx="1.1" fill="url(#a-steel)"/>
<rect x="13" y="24" width="38" height="18" rx="9" fill="url(#a-darkv)"/><rect x="17" y="26" width="30" height="3" rx="1.5" fill="#fff" opacity=".28"/>
<path d="M43.5 25 V16 L39.5 10.5 H52.5 L48.5 16 V25Z" fill="url(#a-steel)"/><path d="M39.5 10.5 H52.5" stroke="url(#a-brass)" stroke-width="2"/>
<path d="M25 24.5 a5.5 5.5 0 0 1 11 0Z" fill="url(#a-brass)"/><path d="M33.6 24.5 h5 v-3 h-5z" fill="url(#a-brass)" opacity=".001"/>
<rect x="7" y="16" width="15" height="27" rx="1.6" fill="url(#a-red)"/><path d="M5 16.4 H24 L22 12 H7Z" fill="url(#a-dark)"/><rect x="10" y="20" width="8.5" height="9" rx="1.4" fill="url(#a-lamp)" stroke="#2a1c08" stroke-width=".9"/>
<rect x="5" y="42" width="50" height="4.2" rx="1" fill="url(#a-dark)"/><path d="M53.5 44 L62 54.5 L53.5 54.5Z" fill="url(#a-steel)"/>
<circle cx="52.5" cy="31" r="2.8" fill="url(#a-lamp)" stroke="#2a1c08" stroke-width=".7"/>
<circle cx="20" cy="50" r="7.8" fill="url(#a-dark)" stroke="url(#a-brass)" stroke-width="1.5"/><circle cx="37" cy="50" r="7.8" fill="url(#a-dark)" stroke="url(#a-brass)" stroke-width="1.5"/>${spokes(20, 50, 6, 3, '#c9a74e', .9)}${spokes(37, 50, 6, 3, '#c9a74e', .9)}
<circle cx="20" cy="50" r="2" fill="url(#a-brass)"/><circle cx="37" cy="50" r="2" fill="url(#a-brass)"/><path d="M20 50 L37 50" stroke="url(#a-brass)" stroke-width="2"/><circle cx="51" cy="52" r="3.8" fill="url(#a-dark)" stroke="url(#a-brass)" stroke-width="1.1"/>
<g class="puff"><circle cx="46" cy="6" r="3.6" fill="#fff" opacity=".88"/><circle cx="51.5" cy="3" r="3" fill="#fff" opacity=".7"/></g>`,
  derrick: `${SH}<ellipse cx="32" cy="55.4" rx="15" ry="2.6" fill="#17111c"/><ellipse cx="27" cy="54.7" rx="5" ry=".9" fill="#fff" opacity=".28"/>
<path d="M12 56 L52 56 L50 51.5 L14 51.5Z" fill="url(#a-wood)"/>
<g stroke-linecap="round" fill="none"><path d="M20 52 L29.5 9 M44 52 L34.5 9" stroke="#3d230d" stroke-width="4.4"/><path d="M20 52 L29.5 9 M44 52 L34.5 9" stroke="#c99560" stroke-width="1.6" transform="translate(-.7 0)"/>
<path d="M22.3 42 H41.7 M24.6 32 H39.4 M26.8 22.5 H37.2 M22.3 42 L39.4 32 M41.7 42 L24.6 32 M24.6 32 L37.2 22.5 M39.4 32 L26.8 22.5" stroke="#4d2d12" stroke-width="2.2"/></g>
<rect x="26.5" y="3.5" width="11" height="6.5" rx="1.2" fill="url(#a-steel)"/><circle cx="32" cy="6.8" r="2.3" fill="url(#a-brass)"/>
<path d="M32 10 V50" stroke="#20242f" stroke-width="1.4"/><rect x="45" y="44" width="11" height="9.5" fill="url(#a-red)"/><path d="M43.5 44.6 L50.5 39.5 L57.5 44.6Z" fill="url(#a-dark)"/>`,
  smokestack: `${SH}<rect x="6" y="44" width="52" height="13" fill="url(#a-brick)"/><path d="M5 44.4 H59 L56 41 H8Z" fill="url(#a-dark)"/>
<rect x="11" y="48" width="5" height="5" fill="url(#a-lamp)"/><rect x="48" y="48" width="5" height="5" fill="url(#a-lamp)"/>
<path d="M25 44 L28.4 10 H37.6 L41 44Z" fill="url(#a-brick)"/><g stroke="#2a0e05" stroke-opacity=".28" stroke-width=".8"><path d="M26.3 36H39.7M27 28.6H39M27.6 21.6H38.4M28 14.8H38"/></g>
<path d="M28 15.6 H38 L38.3 19 H27.7Z" fill="url(#a-brass)"/><path d="M26.6 31 H39.4 L39.9 34.4 H26.1Z" fill="url(#a-brass)"/>
<path d="M26.4 5.6 H39.6 L38.4 10.4 H27.6Z" fill="url(#a-brass)"/><ellipse cx="33" cy="5.8" rx="6.6" ry="1.9" fill="#1a0f0a"/>
<g class="puff"><circle cx="41" cy="3" r="3.2" fill="#d7dae4" opacity=".85"/><circle cx="47" cy="1.4" r="2.6" fill="#d7dae4" opacity=".65"/></g>`,
  lighthouse: `<path d="M5 58 Q9 47 21 49.5 L43 49.5 Q55 47 59 58Z" fill="url(#a-stone)"/><path d="M12 53 Q18 50 24 52" stroke="#fff" stroke-opacity=".4" fill="none"/>
<path d="M62 13 L38 9 L38 13Z" fill="url(#a-glow)" opacity=".42" class="beam"/>
<path d="M23 50 L27 16 H37 L41 50Z" fill="url(#a-white)"/><path d="M26.06 24 H37.94 L38.76 31 H25.24Z M24.65 36 H39.35 L40.2 43 H23.8Z" fill="url(#a-red)"/>
<path d="M29.5 50 v-5 a2.5 2.5 0 0 1 5 0 v5z" fill="#3b2418"/>
<rect x="23.6" y="13.2" width="16.8" height="3.8" rx="1" fill="url(#a-brass)"/><circle cx="32" cy="10.6" r="9.5" fill="url(#a-glow)" opacity=".55" class="lamp"/>
<rect x="28" y="6.6" width="8" height="7" rx="1" fill="url(#a-lamp)" stroke="#6e4c0c" stroke-width=".9"/><path d="M27 6.8 L32 1.6 L37 6.8Z" fill="url(#a-red)"/><circle cx="32" cy="1.4" r="1.2" fill="url(#a-brass)"/>`,
  church: `${SH}<rect x="7" y="32" width="31" height="24" fill="url(#a-white)"/><path d="M4 33.5 L22.5 18 L41 33.5Z" fill="url(#a-darkv)"/>
<rect x="38" y="22" width="14" height="34" fill="url(#a-white)"/><rect x="41.6" y="26" width="6.8" height="9" rx="3.4" fill="#2a2030"/>
<path d="M38 22.4 L45 4.4 L52 22.4Z" fill="url(#a-dark)"/><path d="M45 .6 V6.6 M42.4 3 H47.6" stroke="url(#a-brass)" stroke-width="1.5" stroke-linecap="round"/>
<path d="M15 56 V47 a4.2 4.2 0 0 1 8.4 0 V56Z" fill="#5a2c18"/>
<path d="M9.4 47 V41 a2.4 2.4 0 0 1 4.8 0 V47Z M28 47 V41 a2.4 2.4 0 0 1 4.8 0 V47Z" fill="url(#a-lamp)"/><path d="M42 56 v-6 a3 3 0 0 1 6 0 v6z" fill="#5a2c18"/>`,
  saw: `${SH}<g class="blade"><path d="M57.2 28L60.9 29.5L56.5 32.9L56.2 33.9L59.2 36.5L53.8 38.2L53.2 39.1L55.1 42.6L49.5 42.3L48.6 42.9L49.2 46.9L44 44.7L43 44.9L42.2 48.9L38.1 45.1L37 44.9L34.9 48.4L32.4 43.4L31.4 42.9L28.3 45.4L27.5 39.9L26.8 39.1L23 40.3L24.2 34.9L23.8 33.9L19.8 33.8L22.8 29.1L22.8 28L19.1 26.5L23.5 23.1L23.8 22.1L20.8 19.5L26.2 17.8L26.8 16.9L24.9 13.4L30.5 13.7L31.4 13.1L30.8 9.1L36 11.3L37 11.1L37.8 7.1L41.9 10.9L43 11.1L45.1 7.6L47.6 12.6L48.6 13.1L51.7 10.6L52.5 16.1L53.2 16.9L57 15.7L55.8 21.1L56.2 22.1L60.2 22.2L57.2 26.9Z" fill="url(#a-steel)" stroke="#1d2540" stroke-width=".8"/>
<circle cx="40" cy="28" r="14" fill="none" stroke="#1d2540" stroke-opacity=".5" stroke-width="1"/><path d="M28 18 A15 15 0 0 1 42 13" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="40" cy="28" r="5" fill="url(#a-brass)"/><circle cx="40" cy="28" r="1.8" fill="#1d1407"/></g>
<g stroke="#4d2d12" stroke-width="1"><circle cx="14" cy="50" r="7.2" fill="url(#a-wood)"/><circle cx="28.5" cy="50" r="7.2" fill="url(#a-wood)"/><circle cx="21" cy="38.2" r="7.2" fill="url(#a-wood)"/></g>
<g fill="none" stroke="#6b4220" stroke-width=".7" opacity=".85"><circle cx="14" cy="50" r="4.6"/><circle cx="14" cy="50" r="2.2"/><circle cx="28.5" cy="50" r="4.6"/><circle cx="28.5" cy="50" r="2.2"/><circle cx="21" cy="38.2" r="4.6"/><circle cx="21" cy="38.2" r="2.2"/></g>`,
  route66: `${SH}<rect x="30" y="38" width="4.4" height="19" fill="url(#a-steel)"/><rect x="30" y="38" width="1.4" height="19" fill="#fff" opacity=".45"/>
<path d="M9 8 Q32 1.5 55 8 Q57.4 27 49 37 Q41 45 32 47 Q23 45 15 37 Q6.6 27 9 8Z" fill="#14161f"/><path d="M11.4 9.6 Q32 3.8 52.6 9.6 Q54.6 26 47.4 35 Q40 42.6 32 44.6 Q24 42.6 16.6 35 Q9.4 26 11.4 9.6Z" fill="url(#a-creamv)"/>
<text x="32" y="30.5" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="800" font-size="21" fill="#14161f" textLength="26" lengthAdjust="spacingAndGlyphs">66</text><path d="M16 12 Q24 8 32 8" stroke="#fff" stroke-opacity=".8" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  cannon: `${SH}<path d="M9 47 L44 39 L48.5 45 L14 53Z" fill="url(#a-wood)"/>
<g transform="rotate(-17 30 35)"><rect x="9" y="29" width="42" height="11.5" rx="5.5" fill="url(#a-darkv)"/><rect x="12" y="30.4" width="34" height="2.6" rx="1.3" fill="#fff" opacity=".3"/><rect x="21" y="28.6" width="3.2" height="12.3" fill="url(#a-brass)"/><rect x="46" y="27.6" width="5.6" height="13.8" rx="1.8" fill="url(#a-brass)"/><circle cx="12" cy="34.7" r="3.2" fill="url(#a-brass)"/></g>
<circle cx="23" cy="49" r="9" fill="none" stroke="#3d230d" stroke-width="4.2"/><circle cx="23" cy="49" r="9" fill="none" stroke="#c99560" stroke-width="1.4" transform="translate(-.5 -.5)"/>${spokes(23, 49, 8, 4, '#6e4620', 1.4)}<circle cx="23" cy="49" r="2.4" fill="url(#a-brass)"/>
<circle cx="47" cy="53" r="4" fill="url(#a-coal)"/><circle cx="55" cy="53" r="4" fill="url(#a-coal)"/><circle cx="51" cy="47" r="4" fill="url(#a-coal)"/>${dot(46, 51.6, .9)}${dot(54, 51.6, .9)}${dot(50, 45.6, .9)}`,
  wagon: `${SH}<path d="M10 38 L54 38 L52 49 L12 49Z" fill="url(#a-wood)"/><path d="M9 38.4 Q10 8 32 8 Q54 8 55 38.4Z" fill="url(#a-cream)"/>
<path d="M18 36 Q18 14 24 10 M27 36 Q27 12 32 8.4 M37 36 Q37 12 40 9" stroke="#8d7a4a" stroke-opacity=".5" fill="none" stroke-width=".9"/><path d="M50.5 38 Q51.2 21 47.5 13.4 Q55.4 19 55 38Z" fill="#33260f"/>
<path d="M55 47 L62.5 53" stroke="#4c2e13" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="19.5" cy="50" r="10" fill="none" stroke="#3d230d" stroke-width="4"/><circle cx="19.5" cy="50" r="10" fill="none" stroke="#c99560" stroke-width="1.3" transform="translate(-.5 -.5)"/>${spokes(19.5, 50, 9, 4, '#6e4620', 1.3)}<circle cx="19.5" cy="50" r="2.3" fill="url(#a-brass)"/>
<circle cx="46" cy="52.5" r="6.4" fill="none" stroke="#3d230d" stroke-width="3.2"/><circle cx="46" cy="52.5" r="6.4" fill="none" stroke="#c99560" stroke-width="1" transform="translate(-.4 -.4)"/>${spokes(46, 52.5, 5.8, 3, '#6e4620', 1.1)}<circle cx="46" cy="52.5" r="1.8" fill="url(#a-brass)"/>`,
  dam: `<path d="M3 26 H26 V52 H3Z" fill="url(#a-water)"/><path d="M6 32 H20 M9 38 H23 M5 44 H18" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>
<ellipse cx="32" cy="56.4" rx="23" ry="3.6" fill="url(#a-water)"/>
<path d="M24 15 H41 L55 56 H9Z" fill="url(#a-stone)"/><path d="M27 15 L16 56 M33 15 L31 56 M38 15 L46 56" stroke="#3b3d4a" stroke-opacity=".3" stroke-width=".9"/>
<path d="M29.5 21 H35 L37.5 56 H27Z" fill="#e8f4ff" opacity=".85"/><path d="M31 22 L31.6 55 M34 22 L35.4 55" stroke="#8fc0ee" stroke-width=".9"/>
<rect x="21.5" y="11.4" width="22" height="4.6" rx="1" fill="url(#a-brass)"/><path d="M23 11.4 V7 M42 11.4 V7" stroke="url(#a-brass)" stroke-width="1.6" stroke-linecap="round"/>`,
  school: `${SH}<rect x="9" y="33" width="46" height="23" fill="url(#a-red)"/><path d="M6 34 L32 20.5 L58 34Z" fill="url(#a-darkv)"/>
<rect x="27" y="10.5" width="10" height="11" fill="url(#a-white)"/><path d="M25.6 10.8 L32 3 L38.4 10.8Z" fill="url(#a-dark)"/><path d="M29.5 21 v-4.4 a2.5 2.5 0 0 1 5 0 V21Z" fill="url(#a-brass)"/>
<path d="M28 56 V45 a4 4 0 0 1 8 0 V56Z" fill="#3a2112"/><rect x="12.5" y="40" width="9" height="9" fill="url(#a-lamp)" stroke="#2a1c08" stroke-width=".8"/><rect x="42.5" y="40" width="9" height="9" fill="url(#a-lamp)" stroke="#2a1c08" stroke-width=".8"/><path d="M26 56 H38 V58 H26Z" fill="url(#a-stone)"/>`,

  flame: `${SH}<g class="flames"><path d="M32 54 C18 42 22 28 32 14 C42 28 46 42 32 54Z" fill="url(#a-lamp)"/><path d="M32 50 C24 42 26 32 32 22 C38 32 40 42 32 50Z" fill="#fff3c4"/><path d="M32 46 C28 40 29 34 32 28 C35 34 36 40 32 46Z" fill="#fff" opacity=".85"/></g>
<ellipse cx="32" cy="56" rx="16" ry="3.2" fill="url(#a-sh)"/>`,
  wave: `${SH}<path d="M6 40 Q16 28 26 40 T46 40 T66 40" fill="none" stroke="url(#a-water)" stroke-width="5" stroke-linecap="round"/>
<path d="M4 48 Q14 36 24 48 T44 48 T64 48" fill="none" stroke="url(#a-water)" stroke-width="5" stroke-linecap="round"/>
<path d="M8 32 Q16 24 24 32" fill="none" stroke="#e8f4ff" stroke-width="2" stroke-linecap="round"/>`,
  storm: `${SH}<path d="M18 28 Q22 16 34 16 Q40 8 50 14 Q60 14 58 26 Q66 30 58 38 H22 Q12 36 18 28Z" fill="url(#a-stone)"/>
<path d="M30 40 L26 50 H32 L28 58" fill="none" stroke="url(#a-brass)" stroke-width="3" stroke-linecap="round"/>
<path d="M42 40 L40 48 M48 36 L46 46" stroke="#dfe8f8" stroke-width="2" stroke-linecap="round"/>`,
  ghost: `${SH}<path d="M32 10 C18 10 14 24 14 34 V54 L20 48 L26 54 L32 48 L38 54 L44 48 L50 54 V34 C50 24 46 10 32 10Z" fill="url(#a-cream)"/>
<circle cx="26" cy="30" r="3.2" fill="#1a1420"/><circle cx="38" cy="30" r="3.2" fill="#1a1420"/>
<circle cx="25" cy="28.6" r="1" fill="#fff"/><circle cx="37" cy="28.6" r="1" fill="#fff"/>
<path d="M27 40 Q32 44 37 40" fill="none" stroke="#4a3418" stroke-width="1.6" stroke-linecap="round"/>`,
  veil: `${SH}<rect x="14" y="16" width="36" height="36" rx="2" fill="url(#a-cream)" stroke="#4a3418" stroke-width="1.2"/>
<path d="M14 16 H50 L32 8 Z" fill="url(#a-darkv)"/>
<path d="M20 28 V46 M32 22 V46 M44 28 V46" stroke="#4a3418" stroke-opacity=".45" stroke-width="1.2"/>
<rect x="18" y="26" width="28" height="16" fill="#2a2030" opacity=".35"/>
<path d="M16 16 Q32 28 48 16" fill="none" stroke="#f5ead0" stroke-width="2"/>`,
  wreath: `${SH}<ellipse cx="32" cy="34" rx="20" ry="22" fill="none" stroke="#3d5a28" stroke-width="7"/>
<ellipse cx="32" cy="34" rx="20" ry="22" fill="none" stroke="url(#a-brass)" stroke-width="2.2" transform="translate(-.5 -.5)"/>
<path d="M32 10 V18 M28 12 H36" stroke="url(#a-brass)" stroke-width="2" stroke-linecap="round"/>
<path d="M24 54 Q32 48 40 54" fill="none" stroke="url(#a-brass)" stroke-width="1.6"/>`,
  moved: `${SH}<rect x="14" y="24" width="28" height="22" fill="url(#a-wood)"/>
<path d="M12 24 L28 10 L44 24Z" fill="url(#a-darkv)"/>
<path d="M24 46 V36 h8 V46Z" fill="#3a2112"/>
<path d="M46 34 H58 M52 28 L58 34 L52 40" fill="none" stroke="url(#a-brass)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  store: `${SH}<rect x="9" y="26" width="46" height="30" fill="url(#a-wood)"/><path d="M12 31 V56 M19 31 V56 M45 31 V56 M52 31 V56" stroke="#2e1a0a" stroke-opacity=".28" stroke-width=".8"/>
<path d="M7 24 L15 12 H49 L57 24 V27 H7Z" fill="url(#a-wood)" stroke="#2e1a0a" stroke-width="1"/><rect x="14" y="15.5" width="36" height="9" rx="1" fill="url(#a-cream)" stroke="#2e1a0a" stroke-width=".8"/><path d="M18 20 H29 M32 20 H46" stroke="#2e1a0a" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
<path d="M4.5 31 H59.5 L57 35.4 H7Z" fill="url(#a-darkv)"/><rect x="26" y="39" width="12" height="17" fill="#33200f"/><rect x="12.5" y="38" width="9.5" height="10" fill="url(#a-lamp)" stroke="#2a1c08" stroke-width=".8"/><rect x="42" y="38" width="9.5" height="10" fill="url(#a-lamp)" stroke="#2a1c08" stroke-width=".8"/>
<path d="M8 35.4 V56 M56 35.4 V56" stroke="url(#a-wood)" stroke-width="2.4"/>`,

  guide: `${SH}<g transform="rotate(-9 24 36)"><rect x="8" y="18" width="26" height="34" rx="1.6" fill="url(#a-creamv)" stroke="#5a3c14" stroke-width="1.3"/><path d="M12 24 H30 M12 30 H28 M12 36 H26" stroke="#8a6a32" stroke-width="1.1" stroke-linecap="round"/></g>
<g transform="rotate(8 44 36)"><rect x="30" y="16" width="26" height="34" rx="1.6" fill="url(#a-cream)" stroke="#5a3c14" stroke-width="1.3"/><path d="M36 24 Q44 27 52 24" stroke="#8a6a32" stroke-width="1.1" fill="none"/></g>
<circle cx="46" cy="20" r="9" fill="#1a2438" stroke="url(#a-brass)" stroke-width="1.7"/>
<path d="M46 12.4 L47.6 19.2 46 20.4 44.4 19.2Z" fill="url(#a-brass)"/>
<path d="M46 27.6 L47.2 21.6 46 20.4 44.8 21.6Z" fill="#e8d9a8"/>
<circle cx="46" cy="20" r="1.6" fill="url(#a-brass)"/>`,
  journal: `${SH}<rect x="12" y="8" width="34" height="44" rx="2.2" fill="url(#a-wood)"/>
<rect x="12" y="8" width="5" height="44" rx="1.4" fill="url(#a-darkv)"/>
<rect x="20" y="13" width="22" height="34" rx="1" fill="none" stroke="url(#a-brass)" stroke-width="1.3"/>
<path d="M24 22 H38 M24 28 H36 M24 34 H34" stroke="#e8d9a8" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>
<g transform="rotate(-28 50 40)"><path d="M42 44 L54 16 L58 18 L46 47Z" fill="url(#a-creamv)" stroke="#3a2112" stroke-width="1"/><path d="M54 16 L58 18 L56.6 12.5Z" fill="#3a2112"/><path d="M44 42 Q46 46 50 47" fill="none" stroke="#5a3c14" stroke-width="1"/></g>`,
};

// engraved / gilded ships, 120 x 100, bow to the right, waterline y=76
const sail = (x, y, w, h, bow = 3) => `<path d="M${x - w} ${y} Q${x} ${y - bow} ${x + w} ${y} L${x + w - 1.5} ${y + h} Q${x} ${y + h + bow + 2} ${x - w + 1.5} ${y + h}Z" fill="url(#a-sail)" stroke="#4d3a1e" stroke-width=".7"/><path d="M${x - w} ${y} Q${x} ${y - bow} ${x + w} ${y} L${x + w - 1.5} ${y + h} Q${x} ${y + h + bow + 2} ${x - w + 1.5} ${y + h}Z" fill="url(#a-hatch)"/><path d="M${x - w - 2} ${y}H${x + w + 2}" stroke="#4d3a1e" stroke-width="1.5" stroke-linecap="round"/>`;
export const SHIP_SYMBOLS = {
  tall: `<g class="rig"><g stroke="#4a2e14" stroke-width="2.2" stroke-linecap="round"><path d="M32 60V6M60 60V0M88 60V10"/></g>
${sail(32, 29, 13, 20)}${sail(32, 9, 9, 15, 2)}${sail(60, 25, 15, 25)}${sail(60, 4, 10.5, 17, 2)}${sail(88, 31, 12, 19)}${sail(88, 13, 8.5, 13, 2)}
<path d="M88 12 L120 52 L88 56Z" fill="url(#a-sail)" stroke="#4d3a1e" stroke-width=".7"/><path d="M88 12 L120 52 L88 56Z" fill="url(#a-hatch)"/><path d="M66 6 L88 10 M60 0 L88 10 L118 50" stroke="#c9b583" stroke-width=".6" fill="none" opacity=".8"/>
<path d="M32 6 l9 -2 -2 3.4 2 2.6z M60 0 l9 -2.4 -2 3.6 2 2.6z M88 10 l9 -2 -2 3.4 2 2.6z" fill="url(#a-brass)" class="pen"/></g>
<path d="M6 58 H102 Q112 56 119 48 L113 66 Q102 80 84 80 H26 Q12 78 8 66Z" fill="url(#a-hull)" stroke="#05091a" stroke-width="1"/><path d="M6 58 H102 Q112 56 119 48" stroke="url(#a-brass)" stroke-width="2.2" fill="none"/><path d="M9 67.5 H108" stroke="url(#a-brass)" stroke-width="1"/>
<g fill="#e9b93f" opacity=".9"><circle cx="24" cy="63" r="1.4"/><circle cx="38" cy="63" r="1.4"/><circle cx="52" cy="63" r="1.4"/><circle cx="66" cy="63" r="1.4"/><circle cx="80" cy="63" r="1.4"/><circle cx="94" cy="63" r="1.4"/></g>
<path d="M4 50 H20 V58 H4Z" fill="url(#a-hull)" stroke="#05091a" stroke-width=".8"/><path d="M4 50 H20" stroke="url(#a-brass)" stroke-width="1.6"/><rect x="8" y="53" width="3" height="3" fill="#fbd45a"/><rect x="13" y="53" width="3" height="3" fill="#fbd45a"/>`,
  schooner: `<g class="rig"><g stroke="#4a2e14" stroke-width="2.2" stroke-linecap="round"><path d="M52 62V6M84 62V12"/></g>
<path d="M50 56 V9 L22 28 L18 56Z" fill="url(#a-sail)" stroke="#4d3a1e" stroke-width=".7"/><path d="M50 56 V9 L22 28 L18 56Z" fill="url(#a-hatch)"/><path d="M82 58 V14 L58 30 L55 58Z" fill="url(#a-sail)" stroke="#4d3a1e" stroke-width=".7"/><path d="M82 58 V14 L58 30 L55 58Z" fill="url(#a-hatch)"/>
<path d="M52 8 L84 12 L117 58 L86 56Z" fill="url(#a-sail)" stroke="#4d3a1e" stroke-width=".7" opacity=".0"/><path d="M86 14 L116 56 L87 54Z" fill="url(#a-sail)" stroke="#4d3a1e" stroke-width=".7"/><path d="M86 14 L116 56 L87 54Z" fill="url(#a-hatch)"/><path d="M52 6 L86 12" stroke="#c9b583" stroke-width=".6"/>
<path d="M52 6 l10 -2 -2.4 3.4 2.4 2.6z" fill="url(#a-brass)" class="pen"/><path d="M84 12 l9 -2 -2 3.4 2 2.6z" fill="url(#a-brass)" class="pen"/><path d="M18 58 H80 M22 28 L50 9" stroke="#4d3a1e" stroke-width="1.3"/></g>
<path d="M14 62 H98 Q106 60 114 55 L108 69 Q98 79 84 79 H26 Q16 77 14 68Z" fill="url(#a-hull)" stroke="#05091a" stroke-width="1"/><path d="M14 62 H98 Q106 60 114 55" stroke="url(#a-brass)" stroke-width="2" fill="none"/><path d="M15 69 H104" stroke="url(#a-brass)" stroke-width=".9"/><g fill="#e9b93f" opacity=".9"><circle cx="30" cy="65.5" r="1.3"/><circle cx="46" cy="65.5" r="1.3"/><circle cx="62" cy="65.5" r="1.3"/><circle cx="78" cy="65.5" r="1.3"/></g>`,
  paddle: `<g class="wheel"><circle cx="17" cy="62" r="16" fill="#26180a" stroke="url(#a-brass)" stroke-width="1.8"/>${spokes(17, 62, 14.4, 6, '#c9a74e', 1.5)}<circle cx="17" cy="62" r="3" fill="url(#a-brass)"/></g>
<path d="M4 66 H106 Q114 66 119 61 L113 77 H12 Q5 75 4 66Z" fill="url(#a-hull)" stroke="#05091a" stroke-width="1"/><path d="M4 66 H106 Q114 66 119 61" stroke="url(#a-brass)" stroke-width="2" fill="none"/><path d="M8 71.5 H108" stroke="url(#a-brass)" stroke-width=".9"/>
<rect x="24" y="49" width="70" height="17" fill="url(#a-cream)" stroke="#4d3a1e" stroke-width=".8"/><rect x="32" y="34" width="54" height="15" fill="url(#a-cream)" stroke="#4d3a1e" stroke-width=".8"/><rect x="52" y="24" width="18" height="10" fill="url(#a-cream)" stroke="#4d3a1e" stroke-width=".8"/>
<path d="M21 49 H97 M29 34 H89 M49 24 H73" stroke="url(#a-brass)" stroke-width="2.2" stroke-linecap="round"/><path d="M50 24 L61 16 L72 24Z" fill="url(#a-hull)" stroke="#05091a" stroke-width=".7"/>
<g fill="#e9b93f"><rect x="29" y="54" width="4" height="5"/><rect x="38" y="54" width="4" height="5"/><rect x="47" y="54" width="4" height="5"/><rect x="56" y="54" width="4" height="5"/><rect x="65" y="54" width="4" height="5"/><rect x="74" y="54" width="4" height="5"/><rect x="83" y="54" width="4" height="5"/>
<rect x="37" y="38" width="4" height="5"/><rect x="46" y="38" width="4" height="5"/><rect x="55" y="38" width="4" height="5"/><rect x="64" y="38" width="4" height="5"/><rect x="73" y="38" width="4" height="5"/><rect x="56" y="27" width="3.6" height="4"/><rect x="63" y="27" width="3.6" height="4"/></g>
<g><path d="M34 36 V8 H41 V36Z M80 36 V10 H87 V36Z" fill="url(#a-dark)" stroke="#05091a" stroke-width=".7"/><path d="M32 9 L43 9 L41 4.6 L34 4.6Z M78 11 L89 11 L87 6.6 L80 6.6Z" fill="url(#a-dark)"/><path d="M34 16 H41 M80 18 H87" stroke="url(#a-brass)" stroke-width="2.2"/><path d="M34 8 H41 M80 10 H87" stroke="url(#a-brass)" stroke-width="1.2"/></g>
<g class="smoke"><circle cx="38" cy="1" r="4" fill="#d7dae4" opacity=".8"/><circle cx="31" cy="-2.5" r="3.2" fill="#d7dae4" opacity=".6"/></g><g class="smoke s2"><circle cx="84" cy="3" r="3.6" fill="#d7dae4" opacity=".75"/><circle cx="77" cy="-.5" r="2.8" fill="#d7dae4" opacity=".55"/></g>
<path d="M61 16 V7" stroke="#4a2e14" stroke-width="1.4"/><path d="M61 7 l9 2 -9 3z" fill="url(#a-red)" class="pen"/>`,
};

export function defsMarkup() {
  const sym = (id, vb, body) => `<symbol id="${id}" viewBox="${vb}" overflow="visible">${body}</symbol>`;
  return GRADS
    + Object.entries(ICON_SYMBOLS).map(([k, v]) => sym('ic-' + k, '0 0 64 64', v)).join('')
    + Object.entries(SHIP_SYMBOLS).map(([k, v]) => sym('sh-' + k, '0 0 120 100', v)).join('');
}
