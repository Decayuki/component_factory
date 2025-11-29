import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateWithAnthropic(feature, stackOptions = {}) {
    const prompt = `
    You are an expert full-stack developer. Generate a complete component for '${feature}'.
    Stack preferences: ${JSON.stringify(stackOptions)}.
    
    Return ONLY a valid JSON object with the following structure:
    {
      "name": "Component Name",
      "description": "Brief description",
      "keywords": ["keyword1", "keyword2"],
      "workflow": ["Step 1: ...", "Step 2: ..."],
      "backend_express": "Complete Express.js code...",
      "backend_next_api": "Complete Next.js API Route code...",
      "frontend_react": "Complete React component code...",
      "frontend_next": "Complete Next.js App Router page/component code...",
      "db_schema_supabase": "SQL or detailed schema description...",
      "typescript_variants": {
        "backend_ts": "TypeScript version of backend...",
        "frontend_ts": "TypeScript version of frontend..."
      },
      "notes": ["Security note...", "Validation note..."]
    }
    
    Ensure the code is production-ready, uses Tailwind CSS and ShadCN UI where applicable for frontend.
    Do not include markdown code blocks, just the raw JSON string.
  `;

    try {
        const message = await anthropic.messages.create({
            max_tokens: 4096,
            messages: [{ role: 'user', content: prompt }],
            model: 'claude-3-5-sonnet-20240620', // Use a capable model
        });

        const content = message.content[0].text;
        // Anthropic might wrap in markdown, so we try to clean it if needed, 
        // but usually with clear instructions it's fine. 
        // We'll try to parse it directly or find the JSON block.
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        const jsonString = jsonMatch ? jsonMatch[0] : content;

        return JSON.parse(jsonString);
    } catch (error) {
        console.error("Anthropic Generation Error:", error);
        throw error;
    }
}
