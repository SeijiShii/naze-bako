// フッタ法務リンク（design-system トークン使用）。
import { LEGAL_DOCS } from '@/features/legal/content';

export function LegalFooter() {
  return (
    <nav aria-label="法務" className="flex flex-wrap gap-3 text-sm text-fg-muted">
      {LEGAL_DOCS.map((doc) => (
        <a key={doc.path} href={doc.path} className="hover:text-primary hover:underline">
          {doc.title}
        </a>
      ))}
    </nav>
  );
}
