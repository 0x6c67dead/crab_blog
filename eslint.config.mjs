import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}", "tests/**/*.{ts,tsx}", "scripts/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["./*", "../*"],
              message:
                "Imports relativos são proibidos. Use sempre o alias '@/*' apontando para 'src/'.",
            },
          ],
        },
      ],
    },
  },
  {
    ignores: [".next/**", "out/**", "node_modules/**", "coverage/**"],
  },
];

export default eslintConfig;
