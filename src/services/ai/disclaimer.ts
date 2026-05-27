// 概説/出典注記の強制付与 + 検索語サジェスト（論点-AI-001 / 論点-INV-001）。
// AI 回答は「概説であり出典確認を」を必ず添え、自分の言葉での要約を促す（出力後処理で差別化）。
import { messages } from '@/lib/messages';

export interface DisclaimerResult {
  body: string; // 注記を含む表示用本文
  searchHints: string[]; // 確認に使える検索語/分野（low-cost サジェスト）
}

/** 回答末尾に概説注記を付与し、確認用の検索語サジェストを抽出する。 */
export function buildDisclaimer(response: string): DisclaimerResult {
  const body = `${response}\n\n— ${messages.ai.disclaimer}`;
  return { body, searchHints: extractSearchHints(response) };
}

/** 回答から確認に使えそうなキーワードを軽量抽出（カギ括弧 / 強調 / 固有語の素朴な拾い上げ）。 */
function extractSearchHints(text: string): string[] {
  const hints = new Set<string>();
  for (const m of text.matchAll(/[「『]([^」』]{2,20})[」』]/g)) {
    if (m[1]) hints.add(m[1]);
  }
  return Array.from(hints).slice(0, 3);
}
