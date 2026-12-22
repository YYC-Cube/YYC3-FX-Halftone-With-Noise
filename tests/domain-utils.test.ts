import { describe, expect, it } from "vitest";
import { cn } from "../src/app/components/ui/utils";

describe("cn 样式类合并", () => {
  it("合并多个类名并过滤假值", () => {
    expect(cn("px-2", "py-1", false, undefined, null, "text-sm")).toBe("px-2 py-1 text-sm");
  });
  it("后声明的 Tailwind 冲突类覆盖前者", () => {
    expect(cn("px-2 px-4", "text-red-500", "text-blue-500")).toBe("px-4 text-blue-500");
  });
  it("支持条件对象与数组输入", () => {
    expect(cn(["flex", "items-center"], { hidden: false, "font-bold": true })).toBe("flex items-center font-bold");
  });
  it("空输入返回空字符串", () => {
    expect(cn()).toBe("");
    expect(cn(false, null, undefined)).toBe("");
  });
});
