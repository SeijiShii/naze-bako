// クライアント アカウント操作: 連携解除＝全削除 / 非破壊サインアウトの分離（S1/S2 + U1 client）。
import { describe, expect, it, vi } from 'vitest';
import { signOutOnly, unlinkAndDeleteAll, type ClientAuthDeps } from './account-actions';

function makeDeps(over: Partial<ClientAuthDeps> = {}): ClientAuthDeps {
  return {
    deleteAllRemote: vi.fn(async () => {}),
    signOut: vi.fn(async () => {}),
    clearLocal: vi.fn(),
    reload: vi.fn(),
    ...over,
  };
}

describe('unlinkAndDeleteAll (連携解除＝全削除)', () => {
  it('U1(client): DELETE /api/me(全削除) → signOut → clearLocal → reload の順で実行', async () => {
    const deps = makeDeps();
    await unlinkAndDeleteAll(deps);
    expect(deps.deleteAllRemote).toHaveBeenCalledOnce();
    expect(deps.signOut).toHaveBeenCalledOnce();
    expect(deps.clearLocal).toHaveBeenCalledOnce();
    expect(deps.reload).toHaveBeenCalledOnce();
  });

  it('U3(client): 全削除が失敗したら以降(signOut/clearLocal/reload)に進まない', async () => {
    const deps = makeDeps({
      deleteAllRemote: vi.fn(async () => {
        throw new Error('delete failed');
      }),
    });
    await expect(unlinkAndDeleteAll(deps)).rejects.toThrow('delete failed');
    expect(deps.signOut).not.toHaveBeenCalled();
    expect(deps.clearLocal).not.toHaveBeenCalled();
    expect(deps.reload).not.toHaveBeenCalled();
  });
});

describe('signOutOnly (非破壊サインアウト)', () => {
  it('S1: signOut + clearLocal + reload を実行し、deleteAllRemote は呼ばない（データ保持）', async () => {
    const deps = makeDeps();
    await signOutOnly(deps);
    expect(deps.signOut).toHaveBeenCalledOnce();
    expect(deps.clearLocal).toHaveBeenCalledOnce();
    expect(deps.reload).toHaveBeenCalledOnce();
    expect(deps.deleteAllRemote).not.toHaveBeenCalled(); // 非破壊（破壊/非破壊の取り違え防止ガード）
  });

  it('S2: signOut が失敗したらローカル状態は維持（clearLocal/reload に進まない）', async () => {
    const deps = makeDeps({
      signOut: vi.fn(async () => {
        throw new Error('signout failed');
      }),
    });
    await expect(signOutOnly(deps)).rejects.toThrow('signout failed');
    expect(deps.clearLocal).not.toHaveBeenCalled();
    expect(deps.reload).not.toHaveBeenCalled();
    expect(deps.deleteAllRemote).not.toHaveBeenCalled();
  });
});
