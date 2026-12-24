---
file: YYC3-项目运维-运维手册.md
title: YYC³ YYC3-FX-Halftone-With-Noise 运维手册
description: YYC³ 项目运维手册 — 环境基线、常用命令、CI 工作流、构建部署、文档导航与故障排查
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [operations, runbook, ci, deployment]
category: guide
language: zh-CN
audience: developers,devops
complexity: basic
---

# YYC³ YYC3-FX-Halftone-With-Noise 运维手册

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 1. 项目概览

- 仓库：`YYC3-FX-Halftone-With-Noise`
- 包名：`yyc3-fx-halftone-with-noise`（v0.0.1）
- 描述：—
- 技术栈：react@19.3.1 · react-dom@19.3.1 · @tailwindcss/vite@4.1.12 · @vitest/coverage-v8@5.0.3 · tailwindcss@4.1.12 · typescript@^5.7.0 · vite@8.4.4 · vitest@5.0.3

## 2. 环境基线

| 项 | 基线 |
| --- | --- |
| Node.js | 22 LTS（见 `.mise.toml`） |
| 包管理器 | pnpm（`packageManager` 字段：`pnpm@10.27.0`） |
| 开发端口 | 8443（`PORT` 可覆盖） |

## 3. 常用命令

| 脚本 | 命令 |
| --- | --- |
| `build` | `vite build --config vite.figma.config.ts` |
| `dev` | `vite --config vite.figma.config.ts` |
| `preview` | `vite preview --config vite.figma.config.ts` |
| `format` | `oxfmt` |
| `test` | `vitest run` |
| `test:coverage` | `vitest run --coverage` |
| `coverage:badge` | `node scripts/update-coverage-badge.mjs` |

## 4. CI 工作流

`.github/workflows/` 现有工作流：

- `ci.yml`

CI 统一执行锁文件安装（`pnpm install --frozen-lockfile`）→ 类型检查/测试/覆盖率门禁 → 生产构建；具体步骤以各工作流文件为准。

## 5. 构建与部署

- 生产构建：`pnpm run build`，产物输出至 `dist/`
- 静态站点基址：`FIGMA_PUBLIC_URL`（未设置时使用 `/`）
- 发布：`dist/` 可发布至静态托管或 GitHub Pages（仓库存在部署工作流时自动发布）

## 6. 文档导航

- 设计指导：`docs/YYC3-项目规范-设计指导.md`
- 运维手册：本文件
- FigmaMake 移除归档：`docs/YYC3-项目基线-FigmaMake移除归档.md`
- 团队标规：`docs/YYC3-团队通用-标规文档/README.md`（指针存根，SSOT 位于工作区 `~/YYC-Cube/docs/YYC3-团队通用-标规文档/`）
- 会话日志：`docs/logs/`

## 7. 故障排查

- `pnpm install --frozen-lockfile` 失败：lockfile 与 `package.json` 不一致，先本地 `pnpm install` 并提交更新后的 lockfile
- 类型/测试失败：运行 `pnpm run typecheck` / `pnpm run test`
- 覆盖率徽章漂移：运行 `pnpm run coverage:badge` 后提交徽章更新
- 端口占用：以 `PORT=<port>` 指定其他端口

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 初版：环境、命令、CI、部署、导航与排障全量补全 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
