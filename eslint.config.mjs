import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    /*
     * three.js / React Three Fiber のレイヤーだけ、React Compiler 由来の
     * purity・immutability ルールを外す。
     *
     * 理由: 3Dの描画ループは「毎フレーム同じオブジェクトを書き換える」ことが
     * 正しい実装であり（material.uniforms.uTime.value += delta など）、
     * 新しいオブジェクトを作り直すとフレームごとにGCが走って
     * 要件 §11.1 の目標FPSを満たせなくなる。
     * また星や粒子の初期配置に Math.random() を使うのは意図的で、
     * useMemo により一度だけ実行される。
     *
     * この例外は 3D 描画コード（src/components/experience/**）に限定し、
     * UI・コンテンツ側では通常どおりルールを有効にしている。
     */
    files: ["src/components/experience/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/purity": "off",
      "react-hooks/immutability": "off",
    },
  },
]);

export default eslintConfig;
