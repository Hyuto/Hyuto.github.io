import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import tseslint from "typescript-eslint";

const BROWSER_ONLY_SHOWCASE_IMPORTS = [
  {
    name: "@tensorflow/tfjs",
    message: "Import @tensorflow/tfjs only inside src/features/showcase/**.",
  },
  {
    name: "onnxruntime-web",
    message: "Import onnxruntime-web only inside src/features/showcase/**.",
  },
  {
    name: "sastrawijs",
    message: "Import sastrawijs only inside src/features/showcase/**.",
  },
];

const typeCheckedConfigs = tseslint.configs.recommendedTypeChecked.map((config) => {
  if (!config.plugins || !("@typescript-eslint" in config.plugins)) {
    return { ...config, files: ["**/*.{ts,tsx,mts}"] };
  }
  const restPlugins = Object.fromEntries(
    Object.entries(config.plugins).filter(([key]) => key !== "@typescript-eslint"),
  );
  return {
    ...config,
    files: ["**/*.{ts,tsx,mts}"],
    plugins: restPlugins,
  };
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...typeCheckedConfigs,
  {
    files: ["**/*.{ts,tsx,mts}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/features/showcase/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: BROWSER_ONLY_SHOWCASE_IMPORTS,
          patterns: [
            {
              group: ["@tensorflow/*"],
              message: "Import TensorFlow.js packages only inside src/features/showcase/**.",
            },
          ],
        },
      ],
    },
  },
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    ".velite/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
