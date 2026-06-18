// フッタ法務リンク + showcase back-link（design-system トークン使用）。
import { LEGAL_DOCS } from "@/features/legal/content";

/** 作者のサービス一覧 (showcase)。O62: 姉妹サービスへの back-link を 1 箇所に集約。 */
export const SHOWCASE_URL = "https://givers.work";

export function LegalFooter() {
  return (
    <nav
      aria-label="法務"
      className="flex flex-wrap gap-3 text-sm text-fg-muted"
    >
      {LEGAL_DOCS.map((doc) => (
        <a
          key={doc.path}
          href={doc.path}
          className="hover:text-primary hover:underline"
        >
          {doc.title}
        </a>
      ))}
      <a
        href={SHOWCASE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="hover:text-primary hover:underline"
      >
        ほかのアプリ
      </a>
    </nav>
  );
}
