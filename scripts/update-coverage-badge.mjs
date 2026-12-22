#!/usr/bin/env node
/**
 * file: update-coverage-badge.mjs
 * description: 从 Vitest coverage-summary.json 自动更新 README 覆盖率徽章（支持 --check 门禁）
 * author: YYC³ Team <admin@0379.email>
 * license: MIT
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const check = process.argv.includes("--check");
const summaryPath = resolve(root, "coverage/coverage-summary.json");
const readmePath = resolve(root, "README.md");

if (!existsSync(readmePath)) {
  console.error("README.md not found");
  process.exit(1);
}
if (!existsSync(summaryPath)) {
  console.error("coverage/coverage-summary.json not found — run pnpm run test:coverage first");
  process.exit(1);
}

const summary = JSON.parse(readFileSync(summaryPath, "utf8"));
const pct = Math.floor(summary.total?.lines?.pct ?? 0);
const color = pct >= 80 ? "brightgreen" : pct >= 60 ? "green" : pct >= 40 ? "yellow" : "orange";
const badge = `[![Coverage](https://img.shields.io/badge/coverage-${pct}%25-${color})](./vitest.config.ts) <!-- yyc3:coverage-badge -->`;
const badgePattern = /\[!\[Coverage\]\(https:\/\/img\.shields\.io\/badge\/coverage-[^\]]*\)\]\(\.\/vitest\.config\.ts\)\s*<!-- yyc3:coverage-badge -->/;

const readme = readFileSync(readmePath, "utf8");
let updated;
if (badgePattern.test(readme)) {
  updated = readme.replace(badgePattern, badge);
} else {
  const lines = readme.split("\n");
  const lastBadge = lines.findLastIndex((l) => l.startsWith("[!["));
  if (lastBadge < 0) {
    console.error("No existing badge block found in README.md");
    process.exit(1);
  }
  lines.splice(lastBadge + 1, 0, badge);
  updated = lines.join("\n");
}

if (check) {
  if (readme !== updated) {
    console.error(`Coverage badge out of date: expected ${pct}% (run pnpm run coverage:badge)`);
    process.exit(1);
  }
  console.log(`Coverage badge up to date: ${pct}%`);
} else {
  if (readme !== updated) {
    writeFileSync(readmePath, updated, "utf8");
    console.log(`Updated coverage badge to ${pct}%`);
  } else {
    console.log(`Coverage badge already ${pct}%`);
  }
}
