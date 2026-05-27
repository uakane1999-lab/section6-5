import typescriptEslint from "@typescript-eslint/eslint-plugin";
import typescriptParser from "@typescript-eslint/parser";
import eslintConfigPrettier from "eslint-config-prettier";

export default [
  {
    // 対象とするファイル（TypeScriptファイル）
    files: ["src/**/*.ts"],
    languageOptions: {
      parser: typescriptParser,
      ecmaVersion: "latest",
      sourceType: "module",
    },
    plugins: {
      "@typescript-eslint": typescriptEslint,
    },
    rules: {
      // 開発中に役立つ基本的なTSルールを適用
      ...typescriptEslint.configs.recommended.rules,
      // 本物のメール送信などで使うため、anyの警告を少し緩めます
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  // 一番最後にPrettierを入れて衝突を防ぐ
  eslintConfigPrettier,
];