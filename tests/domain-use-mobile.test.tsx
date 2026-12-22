// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useIsMobile } from "../src/app/components/ui/use-mobile";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Probe() {
  const mobile = useIsMobile();
  return <span data-testid="mobile">{mobile ? "mobile" : "desktop"}</span>;
}

describe("useIsMobile 断点判定", () => {
  afterEach(() => vi.restoreAllMocks());

  it("宽度小于 768 时返回 true 并响应 matchMedia 变化", async () => {
    let listener: (() => void) | undefined;
    vi.stubGlobal("matchMedia", vi.fn(() => ({
      matches: true,
      addEventListener: (_: string, cb: () => void) => { listener = cb; },
      removeEventListener: vi.fn(),
    })));
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 640 });
    const container = document.createElement("div");
    const root = createRoot(container);
    await act(async () => root.render(<Probe />));
    expect(container.textContent).toBe("mobile");
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 1024 });
    await act(async () => listener?.());
    expect(container.textContent).toBe("desktop");
    await act(async () => root.unmount());
  });
});
