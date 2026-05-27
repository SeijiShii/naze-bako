// 入力検証（SEC-002）。Zod は依存追加せず軽量な自前バリデータで実装（MVP、依存最小）。
import type { QuestionStatus } from '@/db/repositories';

export interface CreateQuestionInput {
  title: string;
  body?: string;
  tags?: string[];
}
export interface UpdateQuestionInput {
  title?: string;
  body?: string;
  tags?: string[];
  status?: QuestionStatus;
  resolutionNote?: string;
}

export class ValidationError extends Error {
  readonly status = 400;
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateCreate(input: CreateQuestionInput): Required<Pick<CreateQuestionInput, 'title'>> & CreateQuestionInput {
  const title = (input.title ?? '').trim();
  if (title.length < 1 || title.length > 200) throw new ValidationError('タイトルを入れてください(200 字まで)');
  if (input.body && input.body.length > 4000) throw new ValidationError('本文が長すぎます');
  validateTags(input.tags);
  return { ...input, title };
}

export function validateUpdate(input: UpdateQuestionInput): UpdateQuestionInput {
  if (input.title !== undefined) {
    const t = input.title.trim();
    if (t.length < 1 || t.length > 200) throw new ValidationError('タイトルを入れてください(200 字まで)');
  }
  if (input.resolutionNote && input.resolutionNote.length > 1000) throw new ValidationError('「分かったこと」が長すぎます');
  validateTags(input.tags);
  return input;
}

function validateTags(tags: string[] | undefined): void {
  if (!tags) return;
  if (tags.length > 10) throw new ValidationError('タグは 10 個までです');
  for (const t of tags) if (t.length > 30) throw new ValidationError('タグは 30 字までです');
}
