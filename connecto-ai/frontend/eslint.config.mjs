import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // Disallow implicit any
      "@typescript-eslint/no-explicit-any": "error",
      // Enforce consistent imports
      "import/order": "off",
      // React 19 — no need to import React for JSX
      "react/react-in-jsx-scope": "off",
    },
  },
];

export default eslintConfig;
