---
file: YYC3-项目规范-设计指导.md
title: YYC³ 项目规范 — 设计指导（Guidelines）
description: YYC³ 设计指导 — 由 guidelines/ 迁入 docs/ 的设计系统与规范
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: stable
tags: [design, guidelines, ui, accessibility]
category: design
language: zh-CN
audience: developers,designers
complexity: basic
---

# YYC³ 项目规范 — 设计指导（Guidelines）

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 迁入说明

本文件由原 `YYC3-项目规范-设计指导.md`（或 `docs/YYC3-项目规范-设计指导.md` / `YYC3-项目规范-设计指导.md`）迁入 `docs/`，依据《YYC³ 团队通用-命名规范》采用 `YYC3-{功能}-{描述}.md` 命名（项目：YYC3-FX-Halftone-With-Noise）。后续设计规范变更请直接维护本文件。

## 一、通用指南

- 仅在必要时使用绝对定位，优先使用 Flexbox / Grid 构建响应式布局
- 随开发持续重构，保持代码整洁
- 保持单文件精简，将辅助函数与组件拆分到独立文件

## 二、设计系统指南

- 基础字号 14px；日期统一格式（如 Jun 10）
- 底部工具栏最多 4 项；不与悬浮操作按钮（FAB）并用
- Chips 以 3 个及以上成组出现；选项 ≤ 2 时使用按钮而非下拉
- 组件变体：Primary（每区块至多一个主操作）、Secondary（描边、透明背景）、Tertiary（纯文本）
- 颜色、圆角、间距与字体一律使用主题令牌（CSS Variables），禁止在页面组件内硬编码主题色
- 键盘可达与可见焦点：仅键盘导航显示焦点环，指针点击不保留焦点框
- 为交互控件提供可访问名称与原生键盘行为；危险操作需明确作用范围

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | guidelines/ 迁入 docs/ 并规范命名；补全设计指导内容 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
