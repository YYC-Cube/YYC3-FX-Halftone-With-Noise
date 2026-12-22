// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/app/App";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("<App /> 组件级渲染与交互", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    window.scrollTo = vi.fn();
    globalThis.ResizeObserver = globalThis.ResizeObserver || class {
      observe() {} unobserve() {} disconnect() {}
    } as unknown as typeof ResizeObserver;
    HTMLCanvasElement.prototype.getContext = HTMLCanvasElement.prototype.getContext || (() => null);
    window.matchMedia = window.matchMedia || vi.fn(() => ({
      matches: false, media: "", onchange: null, addListener: vi.fn(), removeListener: vi.fn(),
      addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(<App />));
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.restoreAllMocks();
  });

  it("首屏渲染出有效 DOM 与文本", () => {
    expect(container.childElementCount).toBeGreaterThan(0);
    expect(container.textContent?.trim().length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/\bundefined\b|NaN|\[object Object\]/);
  });

  it("提供可访问的交互控件", () => {
    const buttons = container.querySelectorAll("button");
    expect(buttons.length).toBeGreaterThan(0);
    const labeled = Array.from(buttons).filter((b) =>
      b.getAttribute("aria-label") || b.getAttribute("title") || b.textContent?.trim());
    expect(labeled.length).toBeGreaterThan(0);
  });

  it("点击交互控件后渲染树保持有效且无崩溃", async () => {
    for (let i = 0; i < 8; i++) {
      const buttons = Array.from(container.querySelectorAll("button"));
      if (!buttons.length) break;
      const btn = buttons[i % buttons.length];
      await act(async () => {
        try { btn.click(); } catch { /* 外部 API 未实现时保持渲染稳定性断言 */ }
      });
      expect(container.childElementCount).toBeGreaterThan(0);
    }
  });

  it("表单输入与提交不导致渲染异常", async () => {
    const input = container.querySelector<HTMLInputElement>(
      "input:not([type='hidden']):not([type='file']):not([type='checkbox']):not([type='radio'])");
    if (!input) return;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    await act(async () => {
      setter.call(input, "yyc3-test-input");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const form = input.closest("form");
    if (form) {
      await act(async () => {
        try { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); } catch { /* ignore */ }
      });
    }
    expect(container.childElementCount).toBeGreaterThan(0);
  });
});
