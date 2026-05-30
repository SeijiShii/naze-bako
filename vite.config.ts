import react from "@vitejs/plugin-react";
import { defineConfig, type Connect, type Plugin } from "vite";

// ローカル dev/E2E 用の no-key API ミドルウェア（pglite + stub auth）。本番は Vercel Functions。
function devApiPlugin(): Plugin {
  return {
    name: "naze-bako-dev-api",
    configureServer(server) {
      // prefix 形式: connect が '/api' マッチで確実に介入（SPA fallback より前）。
      // req.url は prefix 除去後のサブパス → '/api' を補って復元。
      const mw: Connect.NextHandleFunction = (req, res) => {
        let raw = "";
        req.on("data", (c) => (raw += c));
        req.on("end", async () => {
          const url = req.url ?? "/";
          const qIdx = url.indexOf("?");
          const fullPath = "/api" + (qIdx === -1 ? url : url.slice(0, qIdx));
          const query = qIdx === -1 ? "" : url.slice(qIdx + 1);
          try {
            const mod = await server.ssrLoadModule("/src/dev-api/server.ts");
            const body = raw ? JSON.parse(raw) : undefined;
            const result = await mod.handleApi(
              req.method ?? "GET",
              fullPath,
              body,
              query,
              req.headers.authorization, // service-info の HUB シークレット認証用
            );
            res.setHeader("content-type", "application/json");
            if (!result) {
              res.statusCode = 404;
              res.end(JSON.stringify({ error: "not found" }));
              return;
            }
            res.statusCode = result.status;
            res.end(result.body == null ? "" : JSON.stringify(result.body));
          } catch (e) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: (e as Error).message }));
          }
        });
      };
      server.middlewares.use("/api", mw);
    },
  };
}

// アプリ（フロント）ビルド/開発用。テストは vitest.config.ts。
export default defineConfig({
  plugins: [react(), devApiPlugin()],
  resolve: {
    alias: { "@": new URL("./src", import.meta.url).pathname },
  },
});
