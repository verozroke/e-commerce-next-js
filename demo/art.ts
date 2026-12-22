// Собственные иллюстрации демо. Каждая вещь рисуется в цвете товара, билборды собраны из тех же вещей.
// В данных лежит короткий адрес: art:hoodie, а с цветом — art:hoodie#5c6b4a.

function shade(hex: string, amount: number) {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.replace(/./g, '$&$&')
  if (!/^[0-9a-f]{6}$/i.test(h)) h = '8b9099'
  const to = amount < 0 ? 0 : 255, k = Math.abs(amount)
  return '#' + [0, 2, 4].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('')
}
const luma = (hex: string) => { const h = shade(hex, 0).slice(1); return (parseInt(h.slice(0, 2), 16) * 3 + parseInt(h.slice(2, 4), 16) * 6 + parseInt(h.slice(4, 6), 16)) / 2550 }

let uid = 0
const TORSO = 'M150 82Q200 112 250 82L300 104Q318 112 324 132L350 296Q351 306 341 308L313 312Q303 313 301 303L284 206V336H116V206L99 303Q97 313 87 312L59 308Q49 306 50 296L76 132Q82 112 100 104Z'

type Pen = { c: string; d: string; dd: string; l: string }
const line = (p: Pen, d: string, w = 3) => `<path d="${d}" fill="none" stroke="${p.d}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const button = (p: Pen, x: number, y: number, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${p.l}" stroke="${p.dd}" stroke-width="1.5"/>`
const ribs = (p: Pen, x1: number, x2: number, y1: number, y2: number, step = 9) =>
  Array.from({ length: Math.floor((x2 - x1) / step) }, (_, i) => `M${x1 + step * (i + .6)} ${y1}V${y2}`).join('')

/** Вещь: силуэт, тень справа по силуэту и детали поверх. */
function piece(p: Pen, outline: string, details: string, behind = '') {
  const id = `g${uid++}`
  return `${behind}<clipPath id="${id}"><path d="${outline}"/></clipPath><path d="${outline}" fill="${p.c}"/><g clip-path="url(#${id})"><path d="M232 0H400V400H214Q252 250 232 0Z" fill="#000" opacity=".07"/></g><path d="${outline}" fill="none" stroke="${p.d}" stroke-width="3" stroke-linejoin="round"/>${details}`
}

const garments: Record<string, { name: string; draw: (p: Pen) => string }> = {
  tee: {
    name: 'Футболка',
    draw: (p) => piece(p, 'M148 80Q200 116 252 80L306 104Q320 110 328 124L358 184Q362 193 353 198L317 217Q308 221 303 212L286 184V326Q286 334 278 334H122Q114 334 114 326V184L97 212Q92 221 83 217L47 198Q38 193 42 184L72 124Q80 110 94 104Z',
      line(p, 'M137 85Q200 134 263 85') + line(p, 'M114 184Q116 150 108 128M286 184Q284 150 292 128') + line(p, 'M114 322H286', 2) + line(p, 'M56 180L94 200M344 180L306 200', 2) + line(p, 'M150 300Q158 262 150 236M246 306Q238 276 250 240', 2)),
  },
  shirt: {
    name: 'Рубашка',
    draw: (p) => piece(p, 'M156 78H244L300 104Q318 112 324 132L350 296Q351 306 341 308L313 312Q303 313 301 303L284 206V330Q284 344 262 344Q240 344 200 336Q160 344 138 344Q116 344 116 330V206L99 303Q97 313 87 312L59 308Q49 306 50 296L76 132Q82 112 100 104Z',
      `<path d="M164 76Q200 96 236 76L200 118Z" fill="${p.dd}"/><path d="M156 78L166 70L200 116L172 142Z" fill="${p.c}" stroke="${p.d}" stroke-width="3" stroke-linejoin="round"/><path d="M244 78L234 70L200 116L228 142Z" fill="${p.c}" stroke="${p.d}" stroke-width="3" stroke-linejoin="round"/>` +
      line(p, 'M191 124V337M209 124V337', 2) + [146, 184, 222, 260, 298].map((y) => button(p, 200, y)).join('') +
      line(p, 'M116 206Q118 160 108 130M284 206Q282 160 292 130') + line(p, 'M53 280L103 288M347 280L297 288', 2) + line(p, 'M226 176H264V212L245 222L226 212Z', 2)),
  },
  sweater: {
    name: 'Свитер',
    draw: (p) => piece(p, TORSO,
      `<path d="M150 82Q200 112 250 82L258 86Q200 138 142 86Z" fill="${p.c}" stroke="${p.d}" stroke-width="3" stroke-linejoin="round"/>` +
      line(p, 'M116 206Q118 160 108 130M284 206Q282 160 292 130') + line(p, 'M116 312H284') + line(p, ribs(p, 118, 284, 315, 333), 2) + line(p, 'M53 282L103 290M347 282L297 290') +
      [0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${132 + i * 26} ${152 + r * 32}l7 9 7-9" fill="none" stroke="${p.d}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>`).join('')).join('')),
  },
  hoodie: {
    name: 'Худи',
    draw: (p) => piece(p, 'M138 92L300 104Q318 112 324 132L350 296Q351 306 341 308L313 312Q303 313 301 303L284 206V336H116V206L99 303Q97 313 87 312L59 308Q49 306 50 296L76 132Q82 112 100 104Z',
      `<path d="M128 112Q118 44 200 40Q282 44 272 112Q244 142 200 148Q156 142 128 112Z" fill="${p.c}" stroke="${p.d}" stroke-width="3"/><path d="M152 108Q146 66 200 62Q254 66 248 108Q228 128 200 134Q172 128 152 108Z" fill="${p.dd}"/>` +
      `<path d="M184 140V186M216 140V178" stroke="${p.l}" stroke-width="4" stroke-linecap="round"/>` +
      line(p, 'M116 206Q118 160 108 130M284 206Q282 160 292 130') + `<path d="M152 306V276L174 240H226L248 276V306Z" fill="${p.c}" stroke="${p.d}" stroke-width="3" stroke-linejoin="round"/>` +
      line(p, 'M116 314H284') + line(p, ribs(p, 118, 284, 317, 333), 2) + line(p, 'M53 282L103 290M347 282L297 290')),
  },
  bomber: {
    name: 'Бомбер',
    draw: (p) => piece(p, TORSO,
      `<path d="M150 82Q200 112 250 82L258 86Q236 122 206 124H194Q164 122 142 86Z" fill="${p.dd}"/>` + line(p, 'M200 124V336', 5) + `<path d="M200 128V332" stroke="${p.l}" stroke-width="2" stroke-dasharray="4 4"/><rect x="196" y="130" width="8" height="16" rx="3" fill="${p.l}"/>` +
      line(p, 'M116 206Q118 160 108 130M284 206Q282 160 292 130') + `<path d="M116 306H284V336H116Z" fill="${p.dd}"/><path d="M50.500 284L103 293L100 311Q97 313 87 312L59 308Q49 306 50 296Z" fill="${p.dd}"/><path d="M349.500 284L297 293L300 311Q303 313 313 312L341 308Q351 306 350 296Z" fill="${p.dd}"/>` +
      line(p, 'M140 262L158 222M260 262L242 222', 5) + line(p, 'M72 172L108 180M328 172L292 180', 2)),
  },
  coat: {
    name: 'Пальто',
    draw: (p) => piece(p, 'M158 56H242L292 78Q308 86 313 104L334 254Q335 264 325 265L300 268Q290 269 289 259L276 176L290 356Q290 364 282 364H118Q110 364 110 356L124 176L111 259Q110 269 100 268L75 265Q65 264 66 254L87 104Q92 86 108 78Z',
      `<path d="M166 54Q200 68 234 54L204 170H196Z" fill="${p.dd}"/><path d="M158 56L146 74L132 130L158 126L150 142L200 214V172L168 62Z" fill="${p.c}" stroke="${p.d}" stroke-width="3" stroke-linejoin="round"/><path d="M242 56L254 74L268 130L242 126L250 142L200 214V172L232 62Z" fill="${p.c}" stroke="${p.d}" stroke-width="3" stroke-linejoin="round"/>` +
      line(p, 'M200 214V362') + `<path d="M120 226H280L281.500 246H118.500Z" fill="${p.d}"/><rect x="186" y="221" width="28" height="30" rx="3" fill="none" stroke="${p.l}" stroke-width="4"/>` +
      [270, 300].map((y) => button(p, 180, y, 5) + button(p, 220, y, 5)).join('') + line(p, 'M132 278L160 274V288L131 292ZM268 278L240 274V288L269 292Z', 2) + line(p, 'M68 240L113 246M332 240L287 246', 2)),
  },
  vest: {
    name: 'Жилет',
    draw: (p) => piece(p, 'M158 74Q200 92 242 74L276 90Q284 96 282 112Q276 150 290 176V324Q290 336 278 336H122Q110 336 110 324V176Q124 150 118 112Q116 96 124 90Z',
      `<path d="M152 78Q150 58 166 56H234Q250 58 248 78Q226 98 200 98T152 78Z" fill="${p.c}" stroke="${p.d}" stroke-width="3"/><path d="M164 70Q200 86 236 70" fill="none" stroke="${p.d}" stroke-width="2"/>` +
      [136, 176, 216, 256, 296].map((y) => line(p, `M${y < 150 ? 122 : 111} ${y}Q155 ${y + 12} 197 ${y}M203 ${y}Q245 ${y + 12} ${y < 150 ? 278 : 289} ${y}`)).join('') + line(p, 'M200 98V336', 5) + `<rect x="196" y="104" width="8" height="18" rx="3" fill="${p.l}"/>` + line(p, 'M136 262V286M264 262V286', 5)),
  },
  trousers: {
    name: 'Брюки',
    draw: (p) => piece(p, 'M132 48H268L292 350Q292 358 284 358H226Q218 358 217 350L200 168L183 350Q182 358 174 358H116Q108 358 108 350Z',
      line(p, 'M130 72H270') + button(p, 200, 60) + line(p, 'M200 72V124Q200 142 186 146', 2) + line(p, 'M130 78Q132 116 160 74M270 78Q268 116 240 74', 2) + line(p, 'M158 120L146 352M242 120L254 352', 2) + [152, 176, 224, 248].map((x) => line(p, `M${x} 46V74`, 4)).join('')),
  },
  jeans: {
    name: 'Джинсы',
    draw: (p) => piece(p, 'M130 48H270L300 350Q300 358 292 358H226Q218 358 217 350L200 164L183 350Q182 358 174 358H108Q100 358 100 350Z',
      line(p, 'M128 72H272') + button(p, 200, 60, 5) + `<path d="M130 82Q136 118 170 74M270 82Q264 118 230 74M206 76V122Q206 142 188 148M118 326L183 330M282 326L217 330M116 330L106 330" fill="none" stroke="#d9a05b" stroke-width="2.500" stroke-dasharray="6 4"/>` +
      `<path d="M102 334H184L182.500 350Q182 358 174 358H108Q100 358 100 350ZM298 334H216L217.500 350Q218 358 226 358H292Q300 358 300 350Z" fill="${p.l}" opacity=".55"/>` + `<ellipse cx="146" cy="196" rx="14" ry="46" fill="${p.l}" opacity=".3"/><ellipse cx="254" cy="196" rx="14" ry="46" fill="${p.l}" opacity=".3"/>`),
  },
  skirt: {
    name: 'Юбка',
    draw: (p) => piece(p, 'M142 72H258L318 322Q319 330 311 331Q200 350 89 331Q81 330 82 322Z',
      line(p, 'M138 94H262') + line(p, 'M164 96L132 336M188 96L176 340M212 96L224 340M236 96L268 336', 2.5) + button(p, 248, 83)),
  },
  beanie: {
    name: 'Шапка',
    draw: (p) => piece(p, 'M96 236Q92 96 200 92Q308 96 304 236Z',
      line(p, 'M200 94V236M170 97Q138 150 140 236M230 97Q262 150 260 236M144 108Q104 160 112 236M256 108Q296 160 288 236', 2.5) + `<rect x="82" y="226" width="236" height="66" rx="14" fill="${p.c}" stroke="${p.d}" stroke-width="3"/>` + line(p, ribs(p, 90, 312, 234, 284, 13), 2.5)),
  },
  tote: {
    name: 'Шопер',
    draw: (p) => piece(p, 'M104 150H296L310 338Q310 348 300 348H100Q90 348 90 338Z',
      line(p, 'M102 172H298', 2) + `<path d="M172 236q28-34 56 0-28 34-56 0ZM200 218v36" fill="none" stroke="${p.dd}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` + line(p, 'M132 154h26v24h-26ZM242 154h26v24h-26Z', 2),
      `<path d="M145 166V108Q148 56 200 56T255 108V166" fill="none" stroke="${p.d}" stroke-width="13"/><path d="M145 166V108Q148 56 200 56T255 108V166" fill="none" stroke="${p.c}" stroke-width="8"/>`),
  },
}

function draw(kind: string, color: string) {
  const light = luma(color) > .3
  return garments[kind].draw({ c: shade(color, 0), d: shade(color, light ? -.22 : .22), dd: shade(color, light ? -.42 : -.45), l: shade(color, light ? .55 : .5) })
}

const wrap = (inner: string, w = 400, h = 400, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${extra}>${inner}</svg>`

/** Раскладка вокруг свободной середины: на телефоне билборд обрезается до квадрата, текст остаётся читаемым. */
type Item = [kind: string, color: string, x: number, y: number, scale: number, turn: number]
function flatlay(bg: string, items: Item[]) {
  return wrap(`<rect width="1200" height="500" fill="${bg}"/>` + items.map(([k, c, x, y, s, r]) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-200 -200)">${draw(k, c)}</g>`).join(''), 1200, 500, 'preserveAspectRatio="xMidYMid slice"')
}

const billboards: Record<string, { name: string; svg: () => string }> = {
  autumn: { name: 'Осенняя раскладка', svg: () => flatlay('#eadfce', [
    ['coat', '#b98a5e', 150, 250, 1.12, -8], ['sweater', '#a4573d', 452, 34, .62, 14], ['beanie', '#59654a', 720, 40, .5, -10], ['tote', '#efe6d2', 520, 470, .5, -12], ['trousers', '#6f5a48', 742, 472, .55, 78], ['jeans', '#46627f', 1060, 250, 1.1, 9]]) },
  outer: { name: 'Верхняя одежда', svg: () => flatlay('#d5dcd6', [
    ['bomber', '#4f5f4a', 160, 250, 1.12, -7], ['beanie', '#b5533c', 470, 44, .52, 12], ['vest', '#2f4358', 726, 24, .58, -12], ['bomber', '#8c7a5e', 480, 478, .56, 8], ['beanie', '#efe6d2', 738, 464, .5, -14], ['coat', '#31363d', 1048, 250, 1.12, 7]]) },
  knit: { name: 'Трикотаж', svg: () => flatlay('#efd9cd', [
    ['hoodie', '#7d8b9c', 154, 250, 1.12, -8], ['sweater', '#f3ead8', 470, 24, .6, 10], ['tee', '#a4573d', 728, 34, .54, -10], ['sweater', '#59654a', 474, 480, .58, -8], ['tee', '#2f4358', 730, 474, .56, 12], ['sweater', '#c98f3f', 1050, 250, 1.1, 8]]) },
  basics: { name: 'База на каждый день', svg: () => flatlay('#dfe3e8', [
    ['shirt', '#f7f7f4', 156, 250, 1.12, -7], ['tee', '#2f4358', 466, 32, .56, 12], ['tote', '#d9c39a', 734, 22, .5, -10], ['skirt', '#8c4a3d', 474, 484, .56, -6], ['tee', '#f7f7f4', 734, 470, .56, 10], ['jeans', '#5f7f9f', 1052, 250, 1.1, 8]]) },
}

export const gallery = {
  product: Object.entries(garments).map(([k, v]) => ({ url: `art:${k}`, name: v.name })),
  billboard: Object.entries(billboards).map(([k, v]) => ({ url: `art:billboard-${k}`, name: v.name })),
}

const NEUTRAL = '#a9adb3'
const cache = new Map<string, string>()

/** art:… → data:image/svg+xml; остальные адреса возвращаются как есть. */
export function resolveArt(url: string): string {
  if (!url?.startsWith('art:')) return url
  const hit = cache.get(url)
  if (hit) return hit
  const [kind, color] = url.slice(4).split('#')
  const board = billboards[kind.replace('billboard-', '')]
  const svg = kind.startsWith('billboard-') && board ? board.svg()
    : wrap('<rect width="400" height="400" fill="#f3f2ef"/>' + (garments[kind] ? `<ellipse cx="200" cy="372" rx="110" ry="9" fill="#000" opacity=".05"/>${draw(kind, color ? `#${color}` : NEUTRAL)}` : ''))
  const uri = 'data:image/svg+xml,' + encodeURIComponent(svg)
  cache.set(url, uri)
  return uri
}
