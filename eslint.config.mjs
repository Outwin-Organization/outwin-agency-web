import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  // --- unchanged from your existing file ---
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d!.ts",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
      "src/features/studio/sanity-scripts/**",
      "scripts/**",
    ],
  },

  // --- added: accessibility + import hygiene (bridged via FlatCompat,
  // same mechanism your file already uses for next/core-web-vitals) ---
  ...compat.extends(
    "plugin:jsx-a11y/recommended",
    "plugin:import/recommended",
    "plugin:import/typescript",
    "prettier"
  ),

  // --- added: project-specific rules ---
  {
    languageOptions: {
      // Required for type-aware rules below (prefer-nullish-coalescing,
      // switch-exhaustiveness-check). Uses your existing tsconfig.json.
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    // plugins: {
    //   local: { rules: { "no-commented-out-code": noCommentedOutCode } },
    // },
    settings: {
      "import/resolver": {
        typescript: { alwaysTryTypes: true, project: "./tsconfig.json" },
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      // Requires `strictNullChecks` (tsconfig.json has `strict: false`), so this
      // rule cannot function and errors out on every file instead of linting.
      // Re-enable once/if strictNullChecks is turned on project-wide.
      "@typescript-eslint/prefer-nullish-coalescing": "off",
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "@typescript-eslint/consistent-type-imports": "warn",

      "no-param-reassign": ["error", { props: true }],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      // "local/no-commented-out-code": "error",

      "import/no-cycle": "error",
      "import/no-duplicates": "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../../*"],
              message:
                "Use the '@/' path alias instead of a multi-level relative import ('../../').",
            },
          ],
        },
      ],

      "jsx-a11y/alt-text": "error",
      "jsx-a11y/aria-props": "error",
    },
  },
  {
    files: ["*.config.js", "*.config.ts", "*.config.mjs", "scripts/**/*", "supabase/**/*"],
    rules: { "no-console": "off" },
  },
];

export default eslintConfig;
