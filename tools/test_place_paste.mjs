// 貼った文の読み分け(placeText.js)を、答えの表と比べて確かめる。  node tools/test_place_paste.mjs
import { parsePlaceText, EMPTY_MSG } from '../placeText.js'

const FULL = '【場所】\n住所：大阪府大阪市北区梅田3丁目1\n座標：34.702500, 135.495900\nリンク：https://www.google.com/maps?q=34.702500,135.495900'
// [名前, 入れた文, 期待する答え(書いたものだけ比べる)]
const TABLE = [
  ['建工の4行そのまま', FULL, { ok: true, addr: '大阪府大阪市北区梅田3丁目1', lat: 34.7025, lon: 135.4959, link: 'https://www.google.com/maps?q=34.702500,135.495900', notes: [] }],
  ['名前の行つき(5行)', FULL.replace('【場所】', '【場所】\n名前：大阪駅'), { ok: true, name: '大阪駅', lat: 34.7025 }],
  ['1行目の【】なし', FULL.replace('【場所】\n', ''), { ok: true, lat: 34.7025, lon: 135.4959 }],
  ['半角コロンと前後の空白', '  住所 : 大阪市北区  \n 座標:34.7025,135.4959 ', { ok: true, addr: '大阪市北区', lat: 34.7025, lon: 135.4959 }],
  ['住所の行がない', '座標：34.7025, 135.4959', { ok: true, addr: '', lat: 34.7025, notes: ['住所：行がありません(なくても登録できます)'] }],
  ['同じ見出しが2つ(上を使う)', '住所：上の住所\n住所：下の住所\n座標：34.1, 135.1\n座標：35.9, 139.9', { addr: '上の住所', lat: 34.1, lon: 135.1 }],
  ['全角の数字と「、」', '座標：３４．７０２５、１３５．４９５９', { lat: 34.7025, lon: 135.4959 }],
  ['順番が逆', '座標：135.4959, 34.7025', { lat: 34.7025, lon: 135.4959, notes: ['住所：行がありません(なくても登録できます)', '座標：緯度と経度が逆だったので入れかえました'] }],
  ['日本の外は断る', '住所：Paris\n座標：48.8566, 2.3522', { ok: true, addr: 'Paris', lat: null, notes: ['座標：日本の外なので入れませんでした'] }],
  ['住所は100文字まで', `住所：${'あ'.repeat(120)}\n座標：34.7, 135.5`, { addr: 'あ'.repeat(100), notes: ['住所：100文字をこえたので、100文字までにしました'] }],
  ['郵便番号・日本、を外す', '住所：日本、〒542-0083 大阪府大阪市中央区東心斎橋2丁目3-17\n座標：34.67, 135.50', { addr: '大阪府大阪市中央区東心斎橋2丁目3-17' }],
  ['リンクは空白の手前まで', '座標：34.7, 135.5\nリンク：https://www.google.com/maps?q=34.7,135.5 ←ここ', { link: 'https://www.google.com/maps?q=34.7,135.5' }],
  ['座標の行がなければリンクから', '住所：大阪\nリンク：https://www.google.com/maps?q=34.702500,135.495900', { lat: 34.7025, lon: 135.4959, notes: ['座標：リンクの中から読みました'] }],
  ['座標だけ(見出しなし)', '34.70254, 135.49590', { ok: true, lat: 34.70254, lon: 135.4959 }],
  ['Google マップの長いリンクだけ', 'https://www.google.com/maps/place/x/@34.6937,135.5022,17z/data=abc', { ok: true, lat: 34.6937, lon: 135.5022 }],
  ['住所だけ(見出しなし)は読めない', '〒542-0083 大阪府大阪市中央区東心斎橋２丁目３−１７ パピヨンビル', { ok: false, message: EMPTY_MSG, lat: null, addr: '' }],
  ['短いリンクは読めない', 'https://maps.app.goo.gl/AbCdEf123', { ok: false, message: EMPTY_MSG }],
  ['空', '   ', { ok: false, message: EMPTY_MSG }],
  ['関係のない文', 'こんにちは', { ok: false, message: EMPTY_MSG }],
  ['座標の行が壊れている', '住所：大阪\n座標：きた', { ok: true, addr: '大阪', lat: null, notes: ['座標：数字2つが読めませんでした'] }],
]

let bad = 0
for (const [name, input, want] of TABLE) {
  const got = parsePlaceText(input)
  const diffs = Object.entries(want).filter(([k, v]) => JSON.stringify(got[k]) !== JSON.stringify(v))
  if (diffs.length) { bad++; console.log(`✗ ${name}`); for (const [k, v] of diffs) console.log(`    ${k}: 期待 ${JSON.stringify(v)} / 実際 ${JSON.stringify(got[k])}`) }
  else console.log(`✓ ${name}`)
}
console.log(bad ? `\n${bad}件ちがいました` : `\n${TABLE.length}件すべて合っています`)
process.exit(bad ? 1 : 0)
