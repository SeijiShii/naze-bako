// questions リポジトリ — ownedRepo 経由で所有者強制（SEC-001）。
// feature コードはこれを使い、生クエリで questions に触れない（eslint ガードで担保予定）。
import type { DB } from '../client';
import { ownedAggregate, ownedRepo } from '../owned-repo';
import { questions } from '../schema';

export const questionsRepo = (db: DB) => ownedRepo(db, questions);
export const questionsAggregate = (db: DB) => ownedAggregate(db, questions);
