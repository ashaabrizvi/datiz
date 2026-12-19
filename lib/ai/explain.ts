import Anthropic from '@anthropic-ai/sdk'

// The model is one setting, AI_MODEL, so it can change without a code edit.
// Default: Claude Haiku 5.5, the current Haiku model.
export const DEFAULT_AI_MODEL = 'claude-haiku-5-5'

export function resolveModel(value: string | undefined = process.env.AI_MODEL): string {
  const model = value?.trim()
  return model ? model : DEFAULT_AI_MODEL
}

// Created on first use, not at module load: on Cloudflare Workers the
// environment is only bound once a request arrives.
let client: Anthropic | null = null
function getClient() {
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return client
}

export interface ExplainInput {
  question: string
  codeSnippet?: string | null
  options: { label: string; text: string; is_correct: boolean }[]
  selectedIndex: number
}

export async function streamExplanation(input: ExplainInput) {
  const correct = input.options.find(o => o.is_correct)
  const selected = input.options[input.selectedIndex]

  const userMessage = `
Question: ${input.question}
${input.codeSnippet ? `\nCode:\n${input.codeSnippet}` : ''}

Options:
${input.options.map((o) => `${o.label}. ${o.text}${o.is_correct ? ' ✓ (correct)' : ''}`).join('\n')}

The user selected: ${selected?.label}. ${selected?.text}
The correct answer is: ${correct?.label}. ${correct?.text}

Explain why the selected answer is wrong and why the correct answer is right. Be concise and practical.
`

  return getClient().messages.stream({
    model: resolveModel(),
    // Room for the model's own thinking (on by default on Haiku 5.5) plus a short answer.
    // The prompt keeps the visible answer to 3 short paragraphs.
    max_tokens: 2000,
    system: 'You are a data expert. Explain in plain English why a student got a question wrong. Use at most 3 short paragraphs. Be encouraging, specific, and practical. No markdown headers.',
    messages: [{ role: 'user', content: userMessage }],
  })
}
