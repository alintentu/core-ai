import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**", "output/**", ".vite/**", "public/sw.js"] },
  ...tseslint.configs.recommended,
);
