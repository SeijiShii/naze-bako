// 運用チャンネル通知（論点-FB-001）。PII を含めない要約のみ。実送信(メール/webhook)は release。
export interface Notifier {
  send(message: string): Promise<void>;
}

export async function notifyBug(
  notifier: Notifier,
  bug: { id: string; context: Record<string, unknown> },
): Promise<void> {
  // PII を含めない: id と route/version のみ（text 本文は通知に載せない）
  const route = bug.context['route'] ?? '(unknown)';
  await notifier.send(`新しいバグ報告 #${bug.id}（route: ${String(route)}）`);
}
