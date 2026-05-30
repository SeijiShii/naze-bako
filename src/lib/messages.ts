// 軽量メッセージ catalog（論点-UI-001 案A）。ユーザー向け文字列を集約し、
// /flow:wording（O42 対話校正 + 日英整合）が後で効くようにする。MVP は単言語 JA。
// トーン基準は design-system「ボイス&コピー」(O38/O39): 穏やか・知的・急かさない。
export const messages = {
  app: {
    name: "なんで?の貯金箱",
    lead: "ふと浮かんだ「なんで?」を 1 タップで貯めて、あとで調べてスッキリを残す、好奇心のノート。",
  },
  question: {
    capture: "問いを貯める",
    status: {
      unexplored: "未調査",
      resolved: "解決済み",
    },
    emptyTitle: "まだ問いがありません",
    emptyInvite: "気になったこと、ひとつ貯めてみますか?",
    titlePlaceholder: "気になったこと（ひとことでも大丈夫）",
  },
  ai: {
    progressReading: "問いを読み解いています…",
    progressSummarizing: "やさしくまとめています…",
    disclaimer: "概説です。出典はご自身でも確認してみてください。",
    failFallback:
      "いまうまく調べられませんでした。「AIを使わずにまとめる」で書き留めておけます。",
  },
  billing: {
    creditOffer: "100 円で 10 回、追加で調べられます（買い切り・期限なし）。",
    noCredits: "追加回数がありません。",
    // 残り調査回数の常時表示（接尾辞・ラベルも i18n 対象として catalog に集約）
    quotaLabel: "残り調査回数",
    quotaFree: "無料",
    quotaCredit: "追加",
    quotaUnit: "回",
  },
  error: {
    generic:
      "うまくいきませんでした。少し時間をおいて、もう一度お試しください。",
    notFound: "見つかりませんでした。",
    reauth: "もう一度サインインが必要です。",
  },
  feedback: {
    thanks: "ありがとうございます。",
  },
  data: {
    deleteTitle: "データを削除する",
    deleteBody:
      "あなたのデータ（問い・調べたこと・購入記録）をすべて削除できます。ゲスト利用ではこちらでご本人を特定できないため、削除はこのセルフサービスで行ってください。この操作は取り消せません。",
    deleteCta: "全データを削除",
    deleteConfirm: "本当に削除（取り消せません）",
    deleteCancel: "やめる",
  },
  account: {
    // 連携導線（未連携ゲスト向け、O22 段階的認証）
    linkTitle: "他の端末にも引き継ぐ",
    linkBody:
      "アカウントを作ると、スマホとパソコンなど複数の端末で同じ問いを見られます。",
    linkCta: "アカウントを連携する",
    linkNote:
      "この端末で連携前に貯めたデータは、連携したアカウントに引き継がれます。",
    // サインアウト（非破壊・データ保持）
    signOutCta: "サインアウト",
    signOutNote:
      "データはアカウントに残ります。もう一度サインインすれば戻ってきます。",
    // 連携解除（破壊的＝全削除、2 段階確認）
    unlinkTitle: "連携を解除してすべて削除",
    unlinkBody:
      "アカウントとひも付くすべてのデータ（問い・調べたこと・購入記録）を削除します。",
    unlinkWarning: "この操作は取り消せません。削除したデータは元に戻せません。",
    unlinkCta: "連携を解除して全データを削除",
    unlinkConfirm: "本当に解除して全削除（取り消せません）",
    unlinkCancel: "やめる",
  },
  whatIsThis: "これは何?",
} as const;

export type Messages = typeof messages;
