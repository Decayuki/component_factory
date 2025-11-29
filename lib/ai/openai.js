import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function generateWithOpenAI(feature, stackOptions = {}) {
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
    Do not include markdown code blocks (like \`\`\`json), just the raw JSON string.
  `;

    try {
        const completion = await openai.chat.completions.create({
            messages: [{ role: "system", content: "You are a helpful coding assistant." }, { role: "user", content: prompt }],
            model: "gpt-4o", // Or gpt-4-turbo, depending on availability/preference
            response_format: { type: "json_object" },
        });

        const content = completion.choices[0].message.content;
        return JSON.parse(content);
    } catch (error) {
        console.error("OpenAI Generation Error:", error);
        throw error;
    }
}
