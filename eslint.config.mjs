import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  {
    ignores: [".next/**", ".worktrees/**", "node_modules/**", "output/**"]
  },
  ...nextVitals
];

export default eslintConfig;
