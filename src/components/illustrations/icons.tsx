// 自作 SVG イラスト（design-system §7、line-art、currentColor で藍/蜂蜜追従、絵文字不使用）。
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { title?: string };

function base(props: IconProps) {
  const { title, children, ...rest } = props;
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/** ?コインが貯金箱へ — 空状態・ロゴ */
export function BankQuestion(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M8 26h32a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4Z" />
        <path d="M24 26c0-6 0-10 0-12" />
        <path d="M21 10a3 3 0 1 1 4 2.5c-1 .8-1 1.5-1 2.5" />
        <circle cx="24" cy="20" r="0.6" fill="currentColor" />
      </>
    ),
  });
}

/** 電球が灯る — 解決演出・AI 進捗 */
export function BulbSpark(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M18 32a10 10 0 1 1 12 0c-1.5 1-2 2-2 4h-8c0-2-.5-3-2-4Z" />
        <path d="M20 40h8" />
        <path d="M22 44h4" />
      </>
    ),
  });
}

/** やわらかい? — FAB・アクセント */
export function MarkQuestion(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M18 18a6 6 0 1 1 8 5.5c-1.6 1-2 2-2 3.5" />
        <circle cx="24" cy="33" r="1.2" fill="currentColor" />
      </>
    ),
  });
}
