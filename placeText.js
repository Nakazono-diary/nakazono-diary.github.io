// 貼った文から場所を読み分ける(v0.22.6)。画面を持たないので、tools/test_place_paste.mjs で答えの表と比べて確かめる。
// 読み方は建工の工事台帳アプリと同じ決まり:
//  ・行ごとに「住所」「座標」「リンク」(と「名前」)の見出しで読む。コロンは全角・半角どちらでも、前後の空白は無視
//  ・1行目の【…】はなくてもよい。同じ見出しが2つあれば上の行を使う
//  ・読めた項目だけ入れる。読めなかった項目は、わけを一言で(notes)。どれも読めなければ ok: false
//  ・住所は100文字まで。座標は「緯度, 経度」(全角の数字・「、」・順番が逆でも読む。日本の外は断る)
//  ・リンクは1つ目の https:// から空白の手前まで。座標の行がないときだけ、リンクの中の数字を座標に使う
// 貼った文そのものはしまわない(呼んだ側も、読み分けた結果だけを使う)。
export const ADDR_MAX = 100
export const NAME_MAX = 30
export const EMPTY_MSG = '場所さがしの［まとめてコピー］の文を貼ってください'
const HEADS = ['名前', '住所', '座標', 'リンク']
const inJapan = (lat, lon) => lat >= 20 && lat <= 46 && lon >= 122 && lon <= 154

// 「34.7, 135.5」→ { lat, lon } / { error }
export function readCoords(s) {
  const t = String(s || '').normalize('NFKC').replace(/[、，]/g, ',')
  const m = t.match(/(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/)
  if (!m) return { error: '数字2つが読めませんでした' }
  const a = Number(m[1]), b = Number(m[2])
  const r6 = (x) => Math.round(x * 1e6) / 1e6
  if (inJapan(a, b)) return { lat: r6(a), lon: r6(b) }
  if (inJapan(b, a)) return { lat: r6(b), lon: r6(a), swapped: true }
  return { error: '日本の外なので入れませんでした' }
}
const linkOf = (s) => { const m = String(s || '').match(/https:\/\/\S+/); return m ? m[0] : '' }
// リンクの中の座標(?q=34.7,135.5 / @34.7,135.5)
function coordsInLink(url) {
  const m = url.match(/[?&](?:q|query|ll)=(-?\d+\.?\d*)(?:,|%2C)(-?\d+\.?\d*)/i) || url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
  return m ? readCoords(`${m[1]}, ${m[2]}`) : null
}
// 住所の頭の「日本、」「〒530-0001」を外す
const cleanAddr = (a) => a.replace(/^日本[、,]\s*/, '').replace(/^〒?\s*\d{3}-?\d{4}\s*/, '').trim()

export function parsePlaceText(text) {
  const out = { ok: false, name: '', addr: '', lat: null, lon: null, link: '', notes: [] }
  const raw = String(text || '')
  if (!raw.trim()) return { ...out, message: EMPTY_MSG }
  const got = {}
  for (const line0 of raw.split(/\r?\n/)) {
    const line = line0.normalize('NFKC').trim()
    const m = line.match(/^(名前|住所|座標|リンク)\s*:\s*(.*)$/)
    if (m && !(m[1] in got)) got[m[1]] = m[2].trim()   // 同じ見出しは上の行
  }
  const headed = HEADS.some(k => k in got)
  // 見出しのない文(座標だけ・リンクだけ)は、文全体から読む
  if (!headed) {
    const link = linkOf(raw.normalize('NFKC'))
    const c = link ? coordsInLink(link) : readCoords(raw)
    if (c && !c.error) {
      Object.assign(out, { ok: true, lat: c.lat, lon: c.lon })
      if (link) out.link = link
      if (c.swapped) out.notes.push('座標：緯度と経度が逆だったので入れかえました')
      out.notes.push('住所：ありません(なくても登録できます)')
      return out
    }
    if (c && c.error === '日本の外なので入れませんでした') return { ...out, notes: ['座標：日本の外なので入れませんでした'], message: EMPTY_MSG }
    return { ...out, message: EMPTY_MSG }
  }
  if (got['名前']) out.name = got['名前'].slice(0, NAME_MAX)
  if (got['住所']) {
    const a = cleanAddr(got['住所'])
    out.addr = a.slice(0, ADDR_MAX)
    if (a.length > ADDR_MAX) out.notes.push(`住所：${ADDR_MAX}文字をこえたので、${ADDR_MAX}文字までにしました`)
  } else out.notes.push('住所：行がありません(なくても登録できます)')
  if ('リンク' in got) {
    out.link = linkOf(got['リンク'])
    if (!out.link) out.notes.push('リンク：https:// で始まる文字がありませんでした')
  }
  let c = null
  if ('座標' in got) {
    c = readCoords(got['座標'])
    if (c.error) out.notes.push(`座標：${c.error}`)
  }
  if ((!c || c.error) && out.link) {
    const lc = coordsInLink(out.link)
    if (lc && !lc.error) { c = lc; out.notes.push('座標：リンクの中から読みました') }
  }
  if (c && !c.error) {
    out.lat = c.lat; out.lon = c.lon
    if (c.swapped) out.notes.push('座標：緯度と経度が逆だったので入れかえました')
  } else if (!('座標' in got)) out.notes.push('座標：行がありません')
  out.ok = !!(out.name || out.addr || out.link || out.lat != null)
  if (!out.ok) out.message = EMPTY_MSG
  return out
}
