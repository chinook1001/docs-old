// import * as B from "@tscircuit/builder"
import * as B from "@tscircuit/soup"
import { zodToJsonSchema } from "zod-to-json-schema"
import { pascalCase } from "change-case"
import * as fs from "fs"
import { JSONSchemaFaker } from "json-schema-faker"
import prettier from "prettier"
import {
  default_values,
  categories,
  replaceDefaultValues,
  jsonSchemaToMarkdownTable,
} from "./soup-reference-utils"

// Patch to make JSONSchemaFaker work
// https://github.com/json-schema-faker/json-schema-faker/issues/800
;(global as any).location = new URL(import.meta.url)

type JSONSchema = any

const sections: Array<{
  category: string
  element_name: string
  markdown: string
}> = []

const skip_zod_keys = ["any_soup_element"]
for (const element_name of Object.keys(B)) {
  if (skip_zod_keys.includes(element_name)) {
    continue
  }
  const element = (B as any)[element_name]
  if (!element._def) continue
  const schema: any = zodToJsonSchema(element)
  const element_type: string | null = schema?.properties?.type?.const
  const category = categories.find((c) => element_type?.startsWith(c)) ?? "misc"

  let example_json: any
  try {
    if (default_values[element_name]) {
      example_json = default_values[element_name]
    } else {
      example_json = await JSONSchemaFaker.resolve(schema as any)
      replaceDefaultValues(example_json, category, element_name)
    }

    example_json = JSON.stringify(example_json, null, 2)
  } catch (e) {}

  let markdownTable
  if (schema.properties) {
    try {
      markdownTable = jsonSchemaToMarkdownTable(schema)
    } catch (e) {}
  }

  if (element_name === "any_soup_element") {
    example_json = ""
  }

  let markdown = `

### \`${element_name}\`

${schema.description ?? ""}

\`\`\`json
${example_json}
\`\`\`

${markdownTable ?? ""}
  
  `.trim()

  const section = {
    category,
    element_name,
    markdown,
  }
  sections.push(section)
}

const full_markdown_lines: string[] = []
for (const category of categories.concat(["misc"])) {
  full_markdown_lines.push(`## ${pascalCase(category)}\n`)
  for (const section of sections.filter((s) => s.category === category)) {
    full_markdown_lines.push(section.markdown)
  }
}

// console.log(full_markdown_lines.join("\n\n"))

fs.writeFileSync(
  "./snippets/soup-reference.mdx",
  await prettier.format(full_markdown_lines.join("\n"), {
    parser: "mdx",
  }),
)

// const handled_elements: string[] = []

// for (const element of Object.keys(element_schemas)) {
// }

// console.log(zodToJsonSchema(B.Soup.source_simple_resistor))
