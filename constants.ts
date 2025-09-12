export const MODEL_NAME = 'gemini-2.5-flash-preview-04-17';

export interface TechStackOptions {
  cssFramework: string;
  jsLibrary: string;
  templateStyle: string;
  cdnLibraries: string;
}

export const CSS_FRAMEWORKS = [
  { value: 'tailwind', label: 'Tailwind CSS' },
  { value: 'daisyui', label: 'DaisyUI (with Tailwind)' },
  { value: 'bulma', label: 'Bulma' },
  { value: 'bootstrap', label: 'Bootstrap 5' },
  { value: 'materialize', label: 'Materialize CSS' }, // Material Design by Google
  { value: 'foundation', label: 'Foundation' },
  { value: 'semantic-ui', label: 'Semantic UI' },
  { value: 'none', label: 'None (Inline Styles/Basic CSS)' },
];

export const JS_LIBRARIES = [
  { value: 'vanilla', label: 'Vanilla JS' },
  { value: 'htmx', label: 'HTMX' },
  { value: 'alpine', label: 'Alpine.js' },
  { value: 'react', label: 'React (JSX Component)' },
  { value: 'nextjs', label: 'Next.js (JSX Page)' },
  { value: 'vue', label: 'Vue.js (Single File Component)' },
  { value: 'svelte', label: 'Svelte (Component)' },
  { value: 'none', label: 'None (No JavaScript)' },
];

export const TEMPLATE_STYLES = [
  { value: 'html', label: 'HTML' },
  { value: 'jsx', label: 'JSX (for React/Next)' },
  { value: 'erb', label: 'ERB (Ruby on Rails like)' },
  { value: 'phlex', label: 'Phlex (Ruby like)' },
  { value: 'markdown', label: 'Markdown (for content structure)' },
];

const COMMON_OUTPUT_INSTRUCTIONS = `
- Respond ONLY with the code block for the requested template style.
- Do NOT include any explanatory text, markdown formatting (like \`\`\`html or json fences for the main block), or anything else outside of the code itself.
- Ensure the generated code is well-formed and ready to be used.
- If the template style is HTML, provide only the content that would go inside the <body> tag. Do not include !DOCTYPE, html, head, or body tags unless specifically part of the template style (e.g. for a full Vue SFC).
- If the template style is JSX for React/Next.js, provide a functional React component.
- If the template style is a Vue Single File Component (SFC), provide the complete SFC structure (<template>, <script>, <style>).
- If the template style is Svelte, provide the Svelte component structure.
- If images are needed and not provided in the source, use placeholder images from https://picsum.photos/width/height (e.g., <img src="https://picsum.photos/200/300" alt="Placeholder">).
- For icons, try to use SVG paths if simple and appropriate.
`;

const getTechStackInstructions = (options: TechStackOptions): string => {
  let instructions = `
**Target Technology Stack & Style:**
- **CSS Framework**: ${options.cssFramework}.
  - If 'tailwind' or 'daisyui', use Tailwind CSS utility classes. DaisyUI components can be used if 'daisyui' is selected.
  - If 'bootstrap', 'bulma', 'materialize', 'foundation', or 'semantic-ui', use the respective framework's classes and component structure. Include CDN links if appropriate for HTML output or mention them in comments for component-based frameworks if not directly includable in the snippet.
  - If 'none', use inline styles sparingly or rely on basic HTML element styling. Avoid external CSS definitions unless the template style is Vue SFC or similar.
- **JavaScript Library/Framework**: ${options.jsLibrary}.
  - If 'vanilla', use plain JavaScript for any interactivity.
  - If 'htmx', use HTMX attributes for AJAX, CSS transitions, etc.
  - If 'alpine', use Alpine.js directives (x-data, x-on, etc.) for reactive components.
  - If 'react' or 'nextjs', generate JSX for a functional React component. For Next.js, assume it's a page component.
  - If 'vue', generate a Vue.js Single File Component (SFC) including <template>, <script setup>, and <style scoped> sections.
  - If 'svelte', generate a Svelte component.
  - If 'none', avoid JavaScript or use minimal HTML-native interactivity.
- **Template Style**: ${options.templateStyle}.
  - Generate the output in this format (e.g., plain HTML, JSX for React, Vue SFC).
- **CDN Libraries**: ${options.cdnLibraries || 'None specified'}.
  - If any CDN libraries are specified (e.g., 'Chart.js', 'Lodash'), and the template style is HTML, attempt to include the necessary <script> or <link> tags (e.g., from cdnjs.com). For component-based frameworks, you might import them if appropriate or mention their usage in comments.
`;
  return instructions;
}

export const getGenerationPrompt = (
  initialInstructions: string,
  hasImage: boolean,
  options: TechStackOptions
): string => {
  let prompt = `You are an expert UI/UX designer and versatile frontend developer. Your primary goal is to generate UI code based on the provided inputs.

**Source Inputs:**
${hasImage ? "- An uploaded image of a user interface." : "- No image was uploaded. Rely on the text instructions."}
${initialInstructions ? `- User's Initial Instructions: "${initialInstructions}"` : "- No specific text instructions were provided beyond choosing the tech stack."}

${getTechStackInstructions(options)}

**Task:**
- Analyze the provided image (if any) and/or the user's initial instructions.
- Translate these inputs into a functional and aesthetically pleasing UI structure using the specified technology stack.
- If both an image and text instructions are provided, try to synthesize them. If they conflict, prioritize the text instructions.
- If the request seems to imply a common UI pattern (e.g., dashboard, login form, product card), implement that pattern.
- Be creative and aim for a high-quality, modern look and feel appropriate for the described UI.

${COMMON_OUTPUT_INSTRUCTIONS}
`;
  return prompt;
};

export const getModificationPrompt = (
  currentHtmlOrCode: string,
  modificationInstruction: string,
  options: TechStackOptions
): string => {
  let prompt = `You are an expert UI/UX designer and frontend developer. Your task is to modify an existing piece of UI code based on a user's instruction, while adhering to the original technology stack.

**Context:**
- The user wants to modify an existing UI.
- The modification must be applied to the 'Current UI Code' provided below.
- The 'Target Technology Stack' (CSS framework, JS library, template style) of the current code MUST be preserved.

**User's Modification Instruction:** "${modificationInstruction}"

${getTechStackInstructions(options)}

**Current UI Code (to be modified):**
\`\`\`${options.templateStyle.toLowerCase()}
${currentHtmlOrCode}
\`\`\`

**Task:**
- Apply the user's modification instruction to the 'Current UI Code'.
- Ensure the output is the complete, modified code block.
- Preserve the existing functionality and structure as much as possible, only applying the requested changes accurately.
- If the instruction is unclear, make a best-effort interpretation. If parts are applicable, modify those.

${COMMON_OUTPUT_INSTRUCTIONS}
`;
  return prompt;
};

export const getLinkedPageGenerationPrompt = (
  previousPageHtmlOrCode: string,
  targetPath: string,
  options: TechStackOptions
): string => {
  let prompt = `You are an expert UI/UX designer and frontend developer. Your task is to generate a new UI page/component based on a link or navigation action from a previous page, maintaining style and tech stack consistency.

**Context:**
- The user was on a page (details below) and wants to navigate to a new page/view: "${targetPath}".
- The new page/component must be generated using the SAME 'Target Technology Stack' as the previous page.
- The new page/component should be visually consistent (style, layout, colors, typography) with the 'Previous Page Code'.

**Target Path/Topic for New Page/Component:** "${targetPath}"

${getTechStackInstructions(options)}

**Previous Page Code (for style and tech stack context):**
\`\`\`${options.templateStyle.toLowerCase()}
${previousPageHtmlOrCode}
\`\`\`

**Task:**
- Generate plausible UI code for the new page/component related to "${targetPath}".
- Ensure the new code is visually and structurally consistent with the 'Previous Page Code'. For example, if the previous page had a specific header/footer style, try to replicate that structure and style.
- Create content that makes sense for the given target path/topic.

${COMMON_OUTPUT_INSTRUCTIONS}
`;
  return prompt;
};
