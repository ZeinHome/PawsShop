#!/usr/bin/env node

import fs from "fs";
import path from "path";

// ========================
// 📌 Аргументы
// ========================
const layer = process.argv[2];
const name = process.argv[3];

if (!layer || !name) {
  console.error(
    "❌ Usage: npm run generate:feature -- AddToCartButton",
  );
  process.exit(1);
}

// ========================
// 📌 camelCase
// ========================
const toCamelCase = (str) =>
  str.charAt(0).toLowerCase() + str.slice(1);

const componentName = name; // PascalCase
const folderName = toCamelCase(name); // camelCase

// ========================
// 📌 Пути
// ========================
const ROOT = process.cwd();

const basePath = path.join(
  ROOT,
  "src",
  layer,
  folderName,
);

const uiPath = path.join(basePath, "ui");

// ========================
// 📌 Проверка
// ========================
if (fs.existsSync(basePath)) {
  console.error(
    `❌ ${layer}/${folderName} уже существует`,
  );
  process.exit(1);
}

// ========================
// 📌 Создание папок
// ========================
fs.mkdirSync(uiPath, { recursive: true });

// ========================
// 📌 Файлы
// ========================
const scssFileName = `${folderName}.scss`;

// JSX (✔ исправлено под твой формат)
const component = `import "./${scssFileName}";

const ${componentName} = () => {
  return (
    <button className="btn-primary">
      ${componentName}
    </button>
  );
};

export default ${componentName};
`;

// SCSS
const scss = `.${folderName} {

}
`;

// index.js (✔ default export)
const index = `export { default } from "./ui/${componentName}";
`;

// ========================
// 📌 Запись файлов
// ========================
fs.writeFileSync(
  path.join(uiPath, `${componentName}.jsx`),
  component,
);

fs.writeFileSync(
  path.join(uiPath, scssFileName),
  scss,
);

fs.writeFileSync(
  path.join(basePath, "index.js"),
  index,
);

// ========================
// 📌 GLOBAL SCSS
// ========================
const globalScssPath = path.join(
  ROOT,
  "src",
  "app",
  "styles",
  "global.scss",
);

const scssImportLine = `@import "../../${layer}/${folderName}/ui/${scssFileName}";`;

if (fs.existsSync(globalScssPath)) {
  const content = fs.readFileSync(
    globalScssPath,
    "utf-8",
  );

  if (!content.includes(scssImportLine)) {
    fs.appendFileSync(
      globalScssPath,
      `\n${scssImportLine}`,
    );
  }
}

// ========================
// 📌 LOG
// ========================
console.log(`
✅ Готово:
📁 ${layer}/${folderName}
📦 ${componentName}
🎨 SCSS: ${scssFileName}
`);
// Примеры запуска:
// npm run generate:widget ProductGrid
// npm run generate:feature -- filters
// npm run generate:entity UserCard
// npm run generate:shared Breadcrumbs
