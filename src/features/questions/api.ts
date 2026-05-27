// questions サーバ CRUD ロジック。requireUser 解決済み userId で ownedRepo を使い所有者強制(SEC-001)。
// db インスタンスは注入（features は db を生成しない）。HTTP ハンドラ(Vercel Functions)は薄い wrapper。
import { questionsRepo, type DB, type Question } from '@/db/repositories';
import { validateCreate, validateUpdate, type CreateQuestionInput, type UpdateQuestionInput } from './schema';
import { isStatusConsistent, toMulling, toResolved, toUnexplored } from './status';

export class NotFoundError extends Error {
  readonly status = 404;
  constructor() {
    super('見つかりませんでした');
    this.name = 'NotFoundError';
  }
}

export interface AuthedCtx {
  userId: string;
}

export async function createQuestion(db: DB, ctx: AuthedCtx, input: CreateQuestionInput): Promise<Question> {
  const v = validateCreate(input);
  return questionsRepo(db).insert(ctx.userId, {
    id: crypto.randomUUID(),
    title: v.title,
    body: v.body ?? null,
    tags: v.tags ?? [],
  });
}

export async function listQuestions(
  db: DB,
  ctx: AuthedCtx,
  opts?: { limit?: number },
): Promise<Question[]> {
  return questionsRepo(db).findMany(ctx.userId, { orderByCreatedDesc: true, limit: opts?.limit ?? 50 });
}

export async function updateQuestion(
  db: DB,
  ctx: AuthedCtx,
  id: string,
  input: UpdateQuestionInput,
): Promise<Question> {
  validateUpdate(input);
  // status 遷移は不変条件(resolved ⇔ resolved_at)を status.ts 経由で担保
  const patch: Record<string, unknown> = { ...input };
  if (input.status) {
    const sp =
      input.status === 'resolved'
        ? toResolved(input.resolutionNote)
        : input.status === 'mulling'
          ? toMulling()
          : toUnexplored();
    patch.status = sp.status;
    patch.resolvedAt = sp.resolvedAt;
    if (sp.resolutionNote !== undefined) patch.resolutionNote = sp.resolutionNote;
    if (!isStatusConsistent(sp.status, sp.resolvedAt)) throw new Error('status invariant violated');
  }
  const updated = await questionsRepo(db).update(ctx.userId, id, patch);
  if (!updated) throw new NotFoundError(); // 他人の問い or 不在
  return updated;
}

export async function deleteQuestion(db: DB, ctx: AuthedCtx, id: string): Promise<void> {
  const affected = await questionsRepo(db).remove(ctx.userId, id);
  if (affected === 0) throw new NotFoundError();
}
