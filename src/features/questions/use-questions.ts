// questions データ層（/api/questions へ fetch、楽観的 UI）。dev/E2E は dev-api、本番は Vercel Functions。
import { useCallback, useEffect, useState } from "react";
import type { QuestionCardVM } from "@/components/question-card";
import type { QuestionStatus } from "@/db/repositories";
import { apiFetch } from "@/lib/api-client";
import {
  addOptimistic,
  confirm,
  rollback,
  type OptimisticState,
} from "./optimistic";

interface ApiQuestion {
  id: string;
  title: string;
  status: QuestionStatus;
  tags: string[];
  createdAt: string;
  resolutionNote?: string | null;
}
const toVM = (q: ApiQuestion): QuestionCardVM => ({
  id: q.id,
  title: q.title,
  status: q.status,
  tags: q.tags ?? [],
  createdAt: q.createdAt,
  resolutionNote: q.resolutionNote ?? null,
});

async function api<T>(path: string, opts?: RequestInit): Promise<T | null> {
  const r = await apiFetch(path, opts); // 認証トークンは本番で自動付与（dev は keyless）
  if (r.status === 204) return null;
  if (!r.ok) throw new Error(`api ${r.status}`);
  return (await r.json()) as T;
}

export function useQuestions() {
  const [state, setState] = useState<OptimisticState>({
    items: [],
    pending: new Set(),
  });
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const rows = (await api<ApiQuestion[]>("/api/questions")) ?? [];
    setState({ items: rows.map(toVM), pending: new Set() });
  }, []);

  useEffect(() => {
    reload().catch(() => setError("読み込みに失敗しました"));
  }, [reload]);

  // UC3 状態遷移（分かった→resolved / もやもや→mulling）。PATCH 後にサーバ正で reload。
  const update = useCallback(
    async (
      id: string,
      patch: { status?: QuestionStatus; resolutionNote?: string },
    ) => {
      await api(`/api/questions/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      await reload();
    },
    [reload],
  );

  const create = useCallback(async (title: string) => {
    const tempId = crypto.randomUUID();
    const optimistic: QuestionCardVM = {
      id: tempId,
      title,
      status: "unexplored",
      tags: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((s) => addOptimistic(s, optimistic));
    try {
      const saved = await api<ApiQuestion>("/api/questions", {
        method: "POST",
        body: JSON.stringify({ title }),
      });
      setState((s) => confirm(s, tempId, saved ? toVM(saved) : undefined));
    } catch {
      setState((s) => rollback(s, tempId));
      setError("うまくいきませんでした。もう一度お試しください。");
    }
  }, []);

  return { items: state.items, error, create, update, reload };
}
