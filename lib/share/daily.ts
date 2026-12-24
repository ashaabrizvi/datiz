/** Words to post with the card for yesterday's puzzle. No spoilers. */
export function dailyPostText({ number, siteUrl }: { number: number; siteUrl: string }): string {
  return [
    'A Datiz puzzle: AI wrote this query, and one thing is wrong with it.',
    'Can you spot it? Tell me in the comments.',
    `This was yesterday's puzzle, number ${number}. Today's is free and takes about 60 seconds:\n${siteUrl.replace(/\/$/, '')}/today`,
  ].join('\n\n')
}

/** Alt text for the image, so people using a screen reader can play too. */
export function imageDescription({ number, prompt, aiQuery }: { number: number; prompt: string; aiQuery: string }): string {
  return `Datiz puzzle ${number}. ${prompt} Query: ${aiQuery.replace(/\s+/g, ' ').trim()}`
}
