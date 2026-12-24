---
file: yyc3-fx-halftone-with-noise-发布运维-FAQ.md
title: YYC³ YYC3-FX-Halftone-With-Noise 发布运维与 FAQ
description: YYC3-FX-Halftone-With-Noise 发布运维与 FAQ
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-25
updated: 2026-12-25
status: stable
tags: [operations, deployment, faq, yyc3-fx-halftone-with-noise]
category: guide
language: zh-CN
audience: developers
complexity: intermediate
project: yyc3-fx-halftone-with-noise
phase: development
---


# YYC³ YYC3-FX-Halftone-With-Noise 发布运维与 FAQ

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 核心理念

**五高架构**：高可用 | 高性能 | 高安全 | 高扩展 | 高智能
**五标体系**：标准化 | 规范化 | 自动化 | 可视化 | 智能化
**五化转型**：流程化 | 数字化 | 生态化 | 工具化 | 服务化
**五维评估**：时间维 | 空间维 | 属性维 | 事件维 | 关联维

---

## 一、构建与发布

- **构建命令**：`vite build --config vite.figma.config.ts`
- **部署域名**：`fx-halftone.yyc3.fun`
- **Pages 部署工作流**：deploy-pages.yml
- **构建前检查**：确认 `git lfs pull` 已执行，避免 PNG 以指针形式进入产物。

## 二、CI/CD 工作流

| 文件 | 名称 | 关键命令（摘要） |
| --- | --- | --- |
| `.github/workflows/ci.yml` | CI | `pnpm install --frozen-lockfile`；`pnpm exec tsc --noEmit`；`pnpm run test:coverage`；`node scripts/update-coverage-badge.mjs --check` |
| `.github/workflows/deploy-pages.yml` | Deploy Pages | `pnpm install --frozen-lockfile`；`pnpm run build`；`cp dist/index.html dist/404.html` |

## 三、Git LFS 与资源资产

- `.gitattributes` 将 PNG 等图片纳入 Git LFS；克隆/检出后执行 `git lfs pull`。
- CI 检出需启用 `lfs: true`，否则 `public/yyc3-family.png` 与 `public/yyc3-icons/**` 会变成 LFS 指针。
- Web 标签页与 PWA 图标统一从 `public/yyc3-icons` 读取；如发现旧的 `favicon.png` 引用请改为 `yyc3-icons/favicon/*`。

## 全端图标

全链路（含 Web 标签 favicon）统一使用 `public/yyc3-icons`：

| 端 | 路径 |
| --- | --- |
| Web favicon | `public/yyc3-icons/favicon/favicon.ico`、`favicon-{16,32,48,96}x{...}.png` |
| Web 多尺寸 / apple-touch | `public/yyc3-icons/web/favicon-{16,32,48,64,128,180,192,256,512}.png` |
| iOS | `public/yyc3-icons/ios/AppIcon.appiconset/` |
| Android | `public/yyc3-icons/android/mipmap-*/ic_launcher.png` |
| macOS / Windows / tvOS / watchOS | `public/yyc3-icons/{macos,windows,tvos,watchos}/` |

## 四、FAQ

### Q1：安装依赖失败？

- 确认 Node.js 版本与 `.mise.toml` 一致（Node 22），使用 `pnpm install`，不要混用 npm / yarn。

### Q2：构建后图片显示异常 / 图片为文本指针？

- 执行 `git lfs pull`，并确认 CI checkout 设置了 `lfs: true`。

### Q3：浏览器标签页图标 404？

- 确认 `public/yyc3-icons/favicon/favicon.ico` 与 `favicon-16x16.png`、`favicon-32x32.png` 存在，且 `index.html` 引用 `/yyc3-icons/favicon/*`。

### Q4：CI 覆盖率徽章校验失败？

- 运行 `pnpm run test:coverage` 后执行 `pnpm run coverage:badge` 更新 README 徽章，再检查 `coverage:badge --check` 对应门禁。

### Q5：Pages 部署后刷新子路由 404？

- 静态托管需配置 SPA 回退（如 `404.html`）或确保路由使用 hash / 正确 base 配置。

### Q6：国际化如何接入？

- 参考 README 的设计语言章节，安装 `npm i @yyc3/i18n-core`；词条与语种默认中文，保持中英词条键一致。

### Q7：如何查看/会话留痕与后续改进？

- 查看 [docs/README.md](../README.md) 与 [docs/logs](../logs/)；开发者文档入口见 [docs/yyc3-fx-halftone-with-noise/README.md](./README.md)。

## 五、变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| --- | --- | --- | --- |
| v1.0.0 | 2026-12-25 | 初版：发布运维与 FAQ 文档 | YYC³ Team |

---

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
