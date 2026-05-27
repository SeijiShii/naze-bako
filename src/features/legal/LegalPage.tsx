// 法務ページ（/legal/*）。content.ts の原稿をレンダリング。販売者情報は release で確定（Class C）。
import type { LEGAL_DOCS } from './content';

type LegalDoc = (typeof LEGAL_DOCS)[number];

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <article aria-label={doc.title} className="flex flex-col gap-4">
      <a href="/" className="text-sm text-primary hover:underline">
        ← 戻る
      </a>
      <h1 className="font-heading text-xl text-fg">{doc.title}</h1>
      <div className="flex flex-col gap-3 text-base leading-relaxed text-fg">
        {doc.body.split('\n').map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </article>
  );
}
