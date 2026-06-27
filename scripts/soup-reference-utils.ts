const default_values: Record<string, any> = {
  source_component_id: "source_component_1",
  voltage: "5V",
  current: "1A",
  resistance: "1k",
  capacitance: "1uF",
  inductance: "1mH",
  width: "5mm",
  height: "5mm",
  frequency: "1kHz",
  duty_cycle: "50%",
  power: "10W",
  temperature: "25C",
  time: "60s",
  length: "1m",
  x: "3mm",
  y: "1mm",
  outer_diameter: "1.2mm",
  inner_diameter: "1mm",
  hole_diameter: "0.08in",
  pcb_x: "-2mm",
  pcb_y: "0mm",
  pcb_rotation: "90deg",
  x1: "1mm",
  y1: "1mm",
  x2: "2mm",
  y2: "2mm",
  port_labels: {
    1: "VCC",
    2: "GND",
    3: "OUT",
  },
  port_arrangement: {
    left_size: 3,
    right_size: 3,
  },
  port_hints: ["1", "left"],
  schematic_route_hints: [
    {
      x: "5mm",
      y: "6mm",
    },
  ],
  pcb_route_hints: [
    {
      x: "5mm",
      y: "6mm",
      via: false,
    },
  ],
  rotation: "90deg",
  pcb_port_ids: ["pcb_port_1", "pcb_port_2"],
  pcb_component_ids: ["pcb_component_1"],
  from_layer: "top",
  to_layer: "bottom",
  layer: "top",
  radius: "5mm",
  layers: ["top", "bottom"],
  layer_ref: "top",
  lines: 1,
  distance: "10mm",
  hole_shape: "round",
  hole_width: "1mm",
  hole_height: "1mm",
  font_size: "1mm",
  stroke_width: "0.1mm",
  text: "Hello, World!",
}

const categories = ["source", "schematic", "pcb"]

function replaceDefaultValues(
  example_json: any,
  category: string,
  element_name: string,
) {
  for (const key of Object.keys(example_json)) {
    if (key.endsWith("_id")) {
      default_values[key] = key.replace("_id", "_1")
    }
    if (key === "name") {
      example_json.name = `${(example_json.ftype ?? element_name)
        .replace("simple_", "")
        .replace(`${category}_`, "")[0]
        .toUpperCase()}1`
    }
    if (default_values[key]) {
      example_json[key] = default_values[key]
    }
    if (typeof example_json[key] === "object") {
      replaceDefaultValues(example_json[key], category, element_name)
    }
  }
  return example_json
}

function jsonSchemaToMarkdownTable(schema: any): string {
  let markdownTable =
    "| Property | Type | Required | Description |\n|---|---|---|---|\n"

  const properties = schema.properties
  const requiredProperties = new Set(schema.required)

  for (const propertyName in properties) {
    let property = properties[propertyName]
    property = {
      ...properties[property?.$ref?.split("/")?.pop()],
      ...property,
    }
    const propertyType = Array.isArray(property.type)
      ? property.type.join(", ")
      : property.type
    const isRequired = requiredProperties.has(propertyName) ? "Yes" : "No"
    const description = property.description ?? ""

    markdownTable += `| ${propertyName} | ${propertyType} | ${isRequired} | ${description} |\n`
  }

  return markdownTable
}

export {
  default_values,
  categories,
  replaceDefaultValues,
  jsonSchemaToMarkdownTable,
}
