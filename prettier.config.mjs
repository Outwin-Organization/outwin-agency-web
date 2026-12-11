/** @type {import("prettier").Config} */
const config = {
  semi: true,
  singleQuote: true,
  trailingComma: "all",
  tabWidth: 2,
  useTabs: false,
  printWidth: 100,
  arrowParens: "always",
  endOfLine: "lf",
  plugins: ["prettier-plugin-tailwindcss"],
  overrides: [
    {
      files: ["*.ar.json", "**/locales/ar/**/*.json"],
      options: {
        printWidth: 200,
      },
    },
  ],
};

export default config;