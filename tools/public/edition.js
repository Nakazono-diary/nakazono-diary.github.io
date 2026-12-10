// この版の設定。公開版(だれでも使える版)。
export const PUBLIC = true
// グーグルドライブの同期に使う「OAuth クライアント ID」。公開版では空(使う人が自分で作って、画面で入れる)。
export const CLIENT_ID = ''
// 同期の準備の案内のページ
export const SETUP_GUIDE = './setup-google.html'
// 裏メニュー(お試しモード。デバッグ用)を使えるか。公開版では使わない(v0.18.7)
export const DEBUG_MENU = false
// 場所さがし(住所や名前で探して［まとめてコピー］する別のページ)の住所。空ならボタンを出さない(v0.22.6)。日記はこのページを開くだけで何も渡さない
export const BASHO_URL = ''
export const TEXT = {
  pasteEmpty: '座標の入った文を貼ってください(Google マップで長押しして出る数字など)',
  pasteHow: 'Google マップで行きたい所を長押しして出る数字(34.70, 135.49 のような)や、長いリンクを、下の欄に長押しで貼ってください。',
  placeExample: '例: 自宅、会社、〇〇病院',
  voiceHint: '声はこの端末の中だけにしまいます(文字にはしません)。文章で残したいときは、キーボードのマイクで入れられます。',
  devices: 'スマホとパソコン',
}
