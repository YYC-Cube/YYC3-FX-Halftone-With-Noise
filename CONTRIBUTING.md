# Contributing to YYC3-FX-Halftone-With-Noise / 贡献指南

Thank you for your interest in contributing to YYC3-FX-Halftone-With-Noise! / 感谢你对 YYC3-FX-Halftone-With-Noise的贡献兴趣！

## Code of Conduct / 行为准则

By participating, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md). / 参与即表示你同意遵守我们的[行为准则](CODE_OF_CONDUCT.md)。

## Getting Started / 快速开始

```bash
git clone git@github.com:YYC-Cube/YYC3-FX-Halftone-With-Noise.git
cd YYC3-FX-Halftone-With-Noise
pnpm install
pnpm run dev
```

## How to Contribute / 如何贡献

1. Fork the repository and create a branch from `main` / 从 `main` 创建功能分支
   - `feat/<topic>` for features / 功能分支
   - `fix/<topic>` for bug fixes / 修复分支
   - `docs/<topic>` for documentation / 文档分支
2. Keep changes minimal and focused; do not refactor unrelated code / 保持变更最小且聚焦，不重构无关代码
3. Write clear commit messages / 编写清晰的提交信息

## Development Workflow / 开发流程

Before opening a pull request, run the full verification suite / 提交 PR 前请运行完整验证套件：

```bash
pnpm run format
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

All checks must pass. / 所有检查必须通过。

## Code Guidelines / 编码规范

- Follow the existing patterns: React 19 function components, TypeScript strict mode, Tailwind CSS 4 / 遵循现有模式
- Keep all state and data local to the browser; never add network uploads or tracking / 数据保持在浏览器本地，禁止添加上传或追踪
- Follow team standards in `docs/YYC3-团队通用-标规文档` / 遵循团队标规文档

## Reporting Bugs / 报告缺陷

Open an issue with: expected behavior, actual behavior, reproduction steps, browser/OS versions. For security vulnerabilities, follow [SECURITY.md](SECURITY.md) instead of opening a public issue. / 提交缺陷请包含预期行为、实际行为、复现步骤与浏览器/OS 版本。安全漏洞请遵循 [SECURITY.md](SECURITY.md) 私下报告。

## License / 许可证

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE). / 贡献即同意你的贡献以 [MIT 许可证](LICENSE) 发布。

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来 · <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
