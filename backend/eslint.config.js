const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  // Bỏ qua các thư mục không cần kiểm tra
  {
    ignores: [
      "node_modules/**",
      "coverage/**",
      "dist/**"
    ]
  },

  // Quy tắc ESLint được khuyến nghị
  js.configs.recommended,

  // Cấu hình Node.js và CommonJS
  {
    files: ["**/*.js"],

    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",

      globals: {
        ...globals.node
      }
    }
  },

  // Cấu hình riêng cho Jest
  {
    files: ["tests/**/*.js"],

    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest
      }
    }
  }
];