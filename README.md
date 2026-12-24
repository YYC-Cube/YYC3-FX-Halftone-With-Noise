# YYC3-FX-Halftone-With-Noise — YYC3-FX-Halftone-With-Noise

![YYC³ Family Banner](public/yyc3-family.png)

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

**中文** | [English](#english)

[![CI](https://github.com/YYC-Cube/YYC3-FX-Halftone-With-Noise/actions/workflows/ci.yml/badge.svg)](https://github.com/YYC-Cube/YYC3-FX-Halftone-With-Noise/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.0.1-green.svg)](package.json)
[![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Three.js](https://img.shields.io/badge/three.js-0.183-black?logo=three.js&logoColor=white)](https://threejs.org)
[![Vitest](https://img.shields.io/badge/tested%20with-Vitest-6e9f18?logo=vitest&logoColor=white)](https://vitest.dev)
[![Contributing](https://img.shields.io/badge/contributions-welcome-orange)](CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/code_of_conduct-required-red)](CODE_OF_CONDUCT.md)
[![Security Policy](https://img.shields.io/badge/security-policy-blueviolet)](SECURITY.md)
[![Coverage](https://img.shields.io/badge/coverage-61%25-green)](./vitest.config.ts) <!-- yyc3:coverage-badge -->

基于 WebGL（three.js）的半调网点 + 噪声视觉效果生成器：实时调参预览，支持形状模式切换与 PNG / JPEG / SVG 多格式导出，并可生成 React / HTML 嵌入代码。Developed by **YYC³ Team** · YYC³ (YanYuCloudCube™).

## Features

- **实时半调渲染**：`HalftoneCanvas` 基于 three.js/WebGL 渲染半调网点效果，遮罩纹理（`buildMaskTexture`）驱动网点分布
- **丰富参数控制**：`HalftoneControls` 多维参数（颜色、密度、尺寸等）+ SliderRow / Toggle 自定义控件实时调节
- **三种形状模式**：`ShapeMode` 支持 procedural（程序生成）/ svg / png 三种网点形状来源
- **多格式导出**：PNG（1× / 2× / 自定义倍率）、JPEG（q 0.92）、SVG（embedded）
- **代码生成导出**：自动生成 React JSX 与 HTML embed 两类可复用代码片段，带语法高亮 CodeBlock 与一键复制
- **噪声合成**：半调网点叠加噪声（noise）纹理，形成 halftone-with-noise 复合视觉效果

## Quick Start

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

## Architecture

```mermaid
flowchart LR
    A["main.tsx"] --> B["App.tsx<br/>控制面板 + 代码生成"]
    B --> C["HalftoneCanvas<br/>three.js WebGL 渲染"]
    C --> D["导出管线<br/>PNG / JPEG / SVG"]
    B --> E["UI 控件<br/>SliderRow / Toggle / CodeBlock"]
```

| 模块 | 职责 |
| --- | --- |
| `src/main.tsx` | React 应用入口，挂载至 `#root` |
| `src/app/App.tsx` | 控制面板 UI、参数状态机、React/HTML 代码片段生成、导出按钮组 |
| `src/app/components/HalftoneCanvas.tsx` | three.js/WebGL 半调渲染核心：`HalftoneControls` 模型、遮罩纹理、PNG/JPEG/SVG 导出方法 |
| `src/styles/` | Tailwind CSS 4 与主题样式（theme / fonts / tailwind） |
| `tests/smoke.test.ts` | 基线冒烟测试：入口挂载点与包名校验 |

## Security / Privacy

- 纯前端本地工具：无后端、无账号体系、无网络上传，画布与参数仅存在于浏览器内存
- 上传的自定义形状（SVG/PNG）仅在本地 DataURL 处理，不外发
- 见 [SECURITY.md](SECURITY.md) 了解安全政策

## Documentation

<!-- yyc3:dev-docs -->
> 📘 开发者文档：[目录索引](./docs/yyc3-fx-halftone-with-noise/README.md) · [架构说明](./docs/yyc3-fx-halftone-with-noise/yyc3-fx-halftone-with-noise-架构说明.md) · [快速开始与构建测试](./docs/yyc3-fx-halftone-with-noise/yyc3-fx-halftone-with-noise-快速开始-构建测试.md) · [发布运维与 FAQ](./docs/yyc3-fx-halftone-with-noise/yyc3-fx-halftone-with-noise-发布运维-FAQ.md) · [文档总索引](./docs/README.md)


| Document | Description |
| --- | --- |
| [English](#english) | English README |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Community code of conduct |
| [SECURITY.md](SECURITY.md) | Security policy |

## License

MIT — see [LICENSE](LICENSE).

---

## 中文

# YYC3-FX-Halftone-With-Noise

基于 WebGL 的半调网点 + 噪声视觉效果生成器（YYC³ Family 成员）：以 React 18 + three.js 构建的可视化调参工具，面向设计师与开发者输出可复用的视觉效果资产。

## 🌍 设计语言 · Design Language

**双语全局全维度覆盖 / Bilingual global coverage in all dimensions**

- 当前语种 / Current language：**中文 / Chinese**（默认显示 / default display）
- 副语种 / Secondary language：English
- 可安装 YYC³ 自研语言包 / Installable YYC³ self-developed i18n package：

```bash
npm i @yyc3/i18n-core
```

> @yyc3/i18n-core 是 YYC³（YanYuCloudCube）智能应用链中的国际化基础设施层，为整个生态提供多语言、AI翻译、MCP协议集成能力。它不仅是一个独立的 i18n 框架，更是 YYC³ 生态「五高五标五化五维」核心理念在国际化领域的具体落地。
>
> @yyc3/i18n-core is the i18n infrastructure layer of the YYC³ (YanYuCloudCube) intelligent application chain, providing multilingual support, AI translation and MCP protocol integration. It is not only an independent i18n framework, but also a concrete implementation of the YYC³ "Five-High, Five-Standard, Five-Transformation, Five-Dimension" core philosophy in the internationalization domain.

## 特性

- **实时半调渲染**：three.js/WebGL 驱动的 `HalftoneCanvas`，遮罩纹理控制网点分布，噪声叠加形成复合质感
- **全维度调参**：颜色（hex/RGB 互转工具函数）、网点密度、尺寸等参数实时生效，自定义 SliderRow / Toggle / Divider 控件
- **形状模式**：procedural（程序化形状）/ svg / png 三种模式，SVG 与 PNG 形状经本地 DataURL 加载
- **导出能力**：PNG（1× / 2× / 自定义 scale）、JPEG（质量 0.92）、SVG（embedded），`HalftoneCanvasMethods` 暴露统一导出接口
- **代码片段生成**：`genReactCode` 自动生成当前参数对应的 React JSX 与 HTML embed 代码，语法高亮 CodeBlock 展示，CopyBtn 一键复制

## 快速开始

```bash
pnpm install        # 安装依赖
pnpm run dev        # 本地开发服务器
pnpm exec tsc --noEmit  # 类型检查
pnpm run test       # Vitest 冒烟测试
pnpm run build      # 生产构建
```

## 架构

| 模块 | 职责 |
| --- | --- |
| `src/main.tsx` | React 应用入口，挂载至 index.html 的 `#root` |
| `src/app/App.tsx` | 控制面板、参数状态、代码生成与导出入口 |
| `src/app/components/HalftoneCanvas.tsx` | WebGL 半调渲染核心与导出方法 |
| `src/styles/` | Tailwind CSS 4 / 主题样式 |
| `tests/smoke.test.ts` | 基线冒烟测试 |

## 安全与隐私

- 纯前端本地工具，无后端服务与账号体系
- 所有渲染、导出与自定义形状处理均在浏览器本地完成，不上传、不追踪
- 安全问题请遵循 [SECURITY.md](SECURITY.md) 私下报告，勿公开提 issue

## 许可证

MIT — 详见 [LICENSE](LICENSE)。

---

<a id="english"></a>

## English

# YYC3-FX-Halftone-With-Noise

A WebGL-based halftone + noise visual effect generator (YYC³ Family member): a parameter-tuning tool built with React 18 + three.js for designers and developers to produce reusable visual effect assets.

## Features

- **Real-time halftone rendering**: three.js/WebGL-powered `HalftoneCanvas` with mask-texture-driven dot distribution and noise overlay
- **Full parameter control**: color (hex/RGB helpers), dot density, size and more, with custom SliderRow / Toggle / Divider controls
- **Shape modes**: procedural / svg / png; SVG and PNG shapes load via local DataURL
- **Export**: PNG (1× / 2× / custom scale), JPEG (quality 0.92), SVG (embedded) via a unified `HalftoneCanvasMethods` interface
- **Code generation**: `genReactCode` emits React JSX and HTML embed snippets for the current parameters, shown in a syntax-highlighted CodeBlock with one-click copy

## Quick Start

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

## Architecture

| Module | Responsibility |
| --- | --- |
| `src/main.tsx` | React entry, mounts to `#root` in index.html |
| `src/app/App.tsx` | Control panel, parameter state, code generation, export entry |
| `src/app/components/HalftoneCanvas.tsx` | WebGL halftone render core and export methods |
| `src/styles/` | Tailwind CSS 4 / theme styles |
| `tests/smoke.test.ts` | Baseline smoke test |

## Security / Privacy

- Pure front-end local tool: no backend, no accounts, no network uploads
- All rendering, export and custom-shape handling happen locally in the browser
- Follow [SECURITY.md](SECURITY.md) to report issues privately

## License

MIT — see [LICENSE](LICENSE).

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
