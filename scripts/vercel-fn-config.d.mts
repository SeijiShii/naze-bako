// 型宣言（build-vercel.mjs と vitest テストの両方から参照される .mjs の型）。
export declare const RAW_BODY_ROUTES: Set<string>;
export declare function vcConfigObject(name: string): {
  runtime: string;
  handler: string;
  launcherType: string;
  shouldAddHelpers: boolean;
};
