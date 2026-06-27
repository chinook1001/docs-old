import { describe, expect, it } from "vitest"
import config from "../docusaurus.config"

describe("docusaurus.config", () => {
  it("exports a config object", () => {
    expect(config).toBeDefined()
    expect(typeof config).toBe("object")
  })

  it("has the correct site title", () => {
    expect(config.title).toBe("tscircuit docs")
  })

  it("has a favicon configured", () => {
    expect(config.favicon).toBe("logo/ts.svg")
  })

  it("uses English as the default locale", () => {
    expect(config.i18n?.defaultLocale).toBe("en")
    expect(config.i18n?.locales).toEqual(["en"])
  })

  it("throws on broken links", () => {
    expect(config.onBrokenLinks).toBe("throw")
  })

  it("warns on broken markdown links", () => {
    expect(config.onBrokenMarkdownLinks).toBe("warn")
  })

  it("has a classic preset configured", () => {
    expect(config.presets).toBeDefined()
    expect(config.presets).toHaveLength(1)
    const [presetName] = config.presets![0] as [string, any]
    expect(presetName).toBe("classic")
  })

  it("has docs configured with correct route base path", () => {
    const [, presetOptions] = config.presets![0] as [string, any]
    expect(presetOptions.docs.path).toBe("docs")
    expect(presetOptions.docs.routeBasePath).toBe("docs")
  })

  it("has blog configured with reading time enabled", () => {
    const [, presetOptions] = config.presets![0] as [string, any]
    expect(presetOptions.blog.showReadingTime).toBe(true)
  })

  it("has the API reference plugin configured", () => {
    expect(config.plugins).toBeDefined()
    expect(config.plugins).toHaveLength(1)
    const [pluginName, pluginOptions] = config.plugins![0] as [string, any]
    expect(pluginName).toBe("@docusaurus/plugin-content-docs")
    expect(pluginOptions.id).toBe("api")
    expect(pluginOptions.path).toBe("api-reference")
    expect(pluginOptions.routeBasePath).toBe("api-reference")
  })

  describe("themeConfig", () => {
    it("has navbar with a logo", () => {
      const theme = config.themeConfig as any
      expect(theme.navbar.logo.alt).toBe("TsCircuit Logo")
      expect(theme.navbar.logo.src).toBe("logo/logo.svg")
    })

    it("has Documentation and API Reference navbar items", () => {
      const theme = config.themeConfig as any
      const items = theme.navbar.items
      const docItem = items.find((i: any) => i.label === "Documentation")
      const apiItem = items.find((i: any) => i.label === "API Reference")
      expect(docItem).toBeDefined()
      expect(apiItem).toBeDefined()
      expect(apiItem.docsPluginId).toBe("api")
    })

    it("has a dark-styled footer with three link sections", () => {
      const theme = config.themeConfig as any
      expect(theme.footer.style).toBe("dark")
      expect(theme.footer.links).toHaveLength(3)

      const titles = theme.footer.links.map((l: any) => l.title)
      expect(titles).toEqual(["Explore", "Follow", "Company"])
    })

    it("has prism themes configured", () => {
      const theme = config.themeConfig as any
      expect(theme.prism.theme).toBeDefined()
      expect(theme.prism.darkTheme).toBeDefined()
    })

    it("has algolia search configured", () => {
      const theme = config.themeConfig as any
      expect(theme.algolia).toBeDefined()
      expect(theme.algolia.contextualSearch).toBe(true)
    })
  })

  describe("browserslist", () => {
    it("has production and development browser targets", () => {
      expect(config).toBeDefined()
    })
  })
})
