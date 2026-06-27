import { describe, expect, it } from "vitest"
import {
  categories,
  default_values,
  jsonSchemaToMarkdownTable,
  replaceDefaultValues,
} from "./soup-reference-utils"

describe("default_values", () => {
  it("contains expected electrical unit values", () => {
    expect(default_values.voltage).toBe("5V")
    expect(default_values.current).toBe("1A")
    expect(default_values.resistance).toBe("1k")
    expect(default_values.capacitance).toBe("1uF")
    expect(default_values.inductance).toBe("1mH")
  })

  it("contains expected dimension values", () => {
    expect(default_values.width).toBe("5mm")
    expect(default_values.height).toBe("5mm")
    expect(default_values.length).toBe("1m")
    expect(default_values.radius).toBe("5mm")
  })

  it("contains port_labels as an object", () => {
    expect(default_values.port_labels).toEqual({
      1: "VCC",
      2: "GND",
      3: "OUT",
    })
  })

  it("contains port_arrangement with left and right sizes", () => {
    expect(default_values.port_arrangement).toEqual({
      left_size: 3,
      right_size: 3,
    })
  })

  it("contains layer-related defaults", () => {
    expect(default_values.from_layer).toBe("top")
    expect(default_values.to_layer).toBe("bottom")
    expect(default_values.layer).toBe("top")
    expect(default_values.layers).toEqual(["top", "bottom"])
    expect(default_values.layer_ref).toBe("top")
  })
})

describe("categories", () => {
  it("contains the three expected categories", () => {
    expect(categories).toEqual(["source", "schematic", "pcb"])
  })

  it("has exactly 3 categories", () => {
    expect(categories).toHaveLength(3)
  })
})

describe("replaceDefaultValues", () => {
  it("replaces keys ending with _id with convention-based values", () => {
    const input = { component_id: "original" }
    const result = replaceDefaultValues(input, "source", "resistor")
    expect(default_values.component_id).toBe("component_1")
  })

  it("replaces name using ftype when present", () => {
    const input = { name: "original", ftype: "source_resistor" }
    const result = replaceDefaultValues(input, "source", "resistor")
    expect(result.name).toBe("R1")
  })

  it("replaces name using element_name as fallback when ftype is absent", () => {
    const input = { name: "original" }
    const result = replaceDefaultValues(input, "source", "source_resistor")
    expect(result.name).toBe("R1")
  })

  it("strips 'simple_' prefix from ftype before generating name", () => {
    const input = { name: "original", ftype: "simple_capacitor" }
    const result = replaceDefaultValues(input, "source", "capacitor")
    expect(result.name).toBe("C1")
  })

  it("strips category prefix from ftype before generating name", () => {
    const input = { name: "original", ftype: "pcb_trace" }
    const result = replaceDefaultValues(input, "pcb", "pcb_trace")
    expect(result.name).toBe("T1")
  })

  it("replaces known keys with default values", () => {
    const input = { voltage: "12V", resistance: "2k", width: "10mm" }
    const result = replaceDefaultValues(input, "source", "resistor")
    expect(result.voltage).toBe("5V")
    expect(result.resistance).toBe("1k")
    expect(result.width).toBe("5mm")
  })

  it("recursively replaces values in nested objects", () => {
    const input = { nested: { voltage: "12V", inner: { current: "2A" } } }
    const result = replaceDefaultValues(input, "source", "resistor")
    expect(result.nested.voltage).toBe("5V")
    expect(result.nested.inner.current).toBe("1A")
  })

  it("leaves unknown keys unchanged", () => {
    const input = { unknown_key: "some_value" }
    const result = replaceDefaultValues(input, "source", "resistor")
    expect(result.unknown_key).toBe("some_value")
  })

  it("returns the same object reference (mutates in place)", () => {
    const input = { voltage: "12V" }
    const result = replaceDefaultValues(input, "source", "resistor")
    expect(result).toBe(input)
  })

  it("handles empty objects", () => {
    const input = {}
    const result = replaceDefaultValues(input, "source", "resistor")
    expect(result).toEqual({})
  })
})

describe("jsonSchemaToMarkdownTable", () => {
  it("generates a markdown table with headers", () => {
    const schema = {
      properties: {
        name: { type: "string", description: "Component name" },
      },
      required: ["name"],
    }
    const result = jsonSchemaToMarkdownTable(schema)
    expect(result).toContain("| Property | Type | Required | Description |")
    expect(result).toContain("|---|---|---|---|")
  })

  it("marks required properties correctly", () => {
    const schema = {
      properties: {
        name: { type: "string", description: "Component name" },
        value: { type: "number", description: "Component value" },
      },
      required: ["name"],
    }
    const result = jsonSchemaToMarkdownTable(schema)
    expect(result).toContain("| name | string | Yes | Component name |")
    expect(result).toContain("| value | number | No | Component value |")
  })

  it("handles array types by joining them", () => {
    const schema = {
      properties: {
        value: { type: ["string", "number"], description: "Mixed type" },
      },
      required: [],
    }
    const result = jsonSchemaToMarkdownTable(schema)
    expect(result).toContain("| value | string, number | No | Mixed type |")
  })

  it("handles missing descriptions", () => {
    const schema = {
      properties: {
        name: { type: "string" },
      },
      required: [],
    }
    const result = jsonSchemaToMarkdownTable(schema)
    expect(result).toContain("| name | string | No |  |")
  })

  it("handles empty required array", () => {
    const schema = {
      properties: {
        name: { type: "string", description: "A name" },
      },
      required: [],
    }
    const result = jsonSchemaToMarkdownTable(schema)
    expect(result).toContain("| name | string | No | A name |")
  })

  it("handles schema with no properties", () => {
    const schema = {
      properties: {},
      required: [],
    }
    const result = jsonSchemaToMarkdownTable(schema)
    expect(result).toBe(
      "| Property | Type | Required | Description |\n|---|---|---|---|\n",
    )
  })

  it("handles multiple properties in order", () => {
    const schema = {
      properties: {
        alpha: { type: "string", description: "First" },
        beta: { type: "number", description: "Second" },
        gamma: { type: "boolean", description: "Third" },
      },
      required: ["alpha", "gamma"],
    }
    const result = jsonSchemaToMarkdownTable(schema)
    const lines = result.trim().split("\n")
    expect(lines).toHaveLength(5)
    expect(lines[2]).toContain("| alpha | string | Yes | First |")
    expect(lines[3]).toContain("| beta | number | No | Second |")
    expect(lines[4]).toContain("| gamma | boolean | Yes | Third |")
  })

  it("resolves $ref properties by merging with referenced definition", () => {
    const schema = {
      properties: {
        base_type: { type: "string", description: "Base type definition" },
        ref_field: { $ref: "#/properties/base_type", type: "string" },
      },
      required: [],
    }
    const result = jsonSchemaToMarkdownTable(schema)
    expect(result).toContain("| ref_field | string |")
  })
})
