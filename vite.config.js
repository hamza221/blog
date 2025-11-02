import { defineConfig } from "vite";

export default defineConfig({
  assetsInclude: ["**/*.md"],
  plugins: [
    {
      name: "md-as-raw",
      enforce: "pre",
      transform(code, id) {
        if (/\.md($|\?)/.test(id)) {
          return { code: `export default ${JSON.stringify(code)};`, map: null };
        }
      },
    },
  ],
});