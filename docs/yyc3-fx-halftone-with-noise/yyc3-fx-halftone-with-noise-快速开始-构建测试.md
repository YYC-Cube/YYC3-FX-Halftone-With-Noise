---
file: yyc3-fx-halftone-with-noise-快速开始-构建测试.md
title: YYC³ YYC3-FX-Halftone-With-Noise 快速开始与构建测试
description: YYC3-FX-Halftone-With-Noise 快速开始与构建测试
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-25
updated: 2026-12-25
status: stable
tags: [quickstart, build, test, yyc3-fx-halftone-with-noise]
category: guide
language: zh-CN
audience: developers
complexity: basic
project: yyc3-fx-halftone-with-noise
phase: development
---


# YYC³ YYC3-FX-Halftone-With-Noise 快速开始与构建测试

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

## 一、环境准备

| 要求 | 版本 / 说明 |
| --- | --- |
| Node.js | 22（建议使用 `.mise.toml` 中声明的版本） |
| 包管理 | pnpm@10.27.0（统一使用 pnpm） |
| Git LFS | 仓库包含 PNG 等二进制资源，首次克隆后执行 `git lfs pull` |

```bash
node -v
pnpm -v
git lfs version
```

## 二、安装与启动

```bash
git clone git@github.com:YYC-Cube/YYC3-FX-Halftone-With-Noise.git
cd YYC3-FX-Halftone-With-Noise
pnpm install
# 开发：vite --config vite.figma.config.ts
pnpm run dev
```

## 三、常用命令

| 命令 | 说明 |
| --- | --- |
| `pnpm run build` | `vite build --config vite.figma.config.ts` |
| `pnpm run dev` | `vite --config vite.figma.config.ts` |
| `pnpm run preview` | `vite preview --config vite.figma.config.ts` |
| `pnpm run format` | `oxfmt` |
| `pnpm run test` | `vitest run` |
| `pnpm run test:coverage` | `vitest run --coverage` |
| `pnpm run coverage:badge` | `node scripts/update-coverage-badge.mjs` |

### 推荐验证顺序

```bash
pnpm run test
pnpm run test:coverage
pnpm run build
```

> 若项目存在格式化或 lint 脚本，提交前请同时执行对应脚本并保持零错误。

## 四、测试与质量门禁

- **测试文件**：4 个（见下）
- **CI 工作流**：CI, Deploy Pages
- **覆盖率脚本**：`pnpm run coverage:badge`

- `tests/app.component.test.tsx`
- `tests/domain-use-mobile.test.tsx`
- `tests/domain-utils.test.ts`
- `tests/smoke.test.ts`

## 五、冒烟验收清单

- [ ] `pnpm install` 成功且无未处理的对等依赖告警
- [ ] 开发服务器启动后可访问页面，浏览器标签图标来自 `/yyc3-icons/favicon/`
- [ ] `pnpm run build` 成功产出 `dist/` 或框架默认产物目录
- [ ] 类型检查、测试（如配置）通过
- [ ] 构建产物中 `yyc3-family.png`、`yyc3-icons/` 为真实图片而非 LFS 指针

## 全端图标

全链路（含 Web 标签 favicon）统一使用 `public/yyc3-icons`：

| 端 | 路径 |
| --- | --- |
| Web favicon | `public/yyc3-icons/favicon/favicon.ico`、`favicon-{16,32,48,96}x{...}.png` |
| Web 多尺寸 / apple-touch | `public/yyc3-icons/web/favicon-{16,32,48,64,128,180,192,256,512}.png` |
| iOS | `public/yyc3-icons/ios/AppIcon.appiconset/` |
| Android | `public/yyc3-icons/android/mipmap-*/ic_launcher.png` |
| macOS / Windows / tvOS / watchOS | `public/yyc3-icons/{macos,windows,tvos,watchos}/` |

## 六、变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| --- | --- | --- | --- |
| v1.0.0 | 2026-12-25 | 初版：环境、安装、构建测试与验收清单 | YYC³ Team |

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
