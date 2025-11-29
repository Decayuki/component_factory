import { generateWithOpenAI } from './openai';
import { generateWithAnthropic } from './anthropic';

export async function generateComponent(feature, provider = 'openai', stackOptions = {}) {
    console.log(`Generating component '${feature}' using ${provider}...`);

    try {
        if (provider === 'anthropic') {
            return await generateWithAnthropic(feature, stackOptions);
        } else {
            // Default to OpenAI
            return await generateWithOpenAI(feature, stackOptions);
        }
    } catch (error) {
        console.error(`Error generating with ${provider}:`, error);
        // Simple fallback logic could go here, but for now we rethrow to let the API handle the error response
        throw new Error(`Failed to generate component with ${provider}: ${error.message}`);
    }
}
