import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

describe("project baseline", () => {
  it("index.html mounts the app", () => {
    const html = readFileSync("index.html", "utf8")
    expect(html).toMatch(/id="root"/)
  })
  it("package name uses lowercase project slug", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8"))
    expect(pkg.name).toMatch(/^yyc3-[a-z0-9-]+$/)
  })
})
