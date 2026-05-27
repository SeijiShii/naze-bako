// SEC-003 / O26: AI 送信前 PII scrub。MVP は正規表現 + 既知パターン（論点-AI-002 案A）。
// メール / 電話 / 長い数字列 / 郵便番号を伏字化。固有名は best-effort（利用規約で機微情報注意喚起）。
export interface ScrubResult {
  scrubbed: string;
  hitCount: number;
}

const PATTERNS: { re: RegExp; label: string }[] = [
  { re: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, label: '[メール]' },
  // 電話（日本: 0XX-XXXX-XXXX / 国際 +81 等、ハイフン/スペース許容）
  { re: /(?:\+?\d{1,3}[-\s]?)?0\d{1,4}[-\s]?\d{1,4}[-\s]?\d{3,4}/g, label: '[電話]' },
  { re: /〒?\s*\d{3}-\d{4}/g, label: '[郵便番号]' },
  // 長い数字列（カード/口座等、10 桁以上の連続数字）
  { re: /\d{10,}/g, label: '[番号]' },
];

export function scrubPII(text: string): ScrubResult {
  let hitCount = 0;
  let scrubbed = text;
  for (const { re, label } of PATTERNS) {
    scrubbed = scrubbed.replace(re, () => {
      hitCount += 1;
      return label;
    });
  }
  return { scrubbed, hitCount };
}
