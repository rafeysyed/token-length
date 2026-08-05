import { GoogleGenAI } from "@google/genai";
import "dotenv/config"; 
import employees from './nested-db.json' with { type: 'json'};
import fs from 'fs/promises';
import { encode } from '@toon-format/toon'

const ai = new GoogleGenAI({});
const TOKEN_COUNT_FILE = 'token-usage.txt';

async function main(query='') {
    const systemInstruction = `
        You are an AI expert for chatting and resolving data retrieval queries on user data.

        User Data:
        ${encode(employees)}
    `;

    try {
        
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash", 
          contents: query,
          config: {
            systemInstruction: systemInstruction, 
          }
        });
    
        // Extract Token Usage
        const usage = response.usageMetadata;
        const promptTokens = usage.promptTokenCount;
        const completionTokens = usage.candidatesTokenCount;
        const totalTokens = usage.totalTokenCount;

        // Export Token Usage
        const entry = 
            `[TOON NESTED]\n` + 
            `Prompt Tokens: ${promptTokens}\n` +     
            `Completion Tokens: ${completionTokens}\n` 
            `\n`;

        await fs.appendFile(TOKEN_COUNT_FILE, entry);

        console.log(`Query processed.`);
        console.log(`Response text: ${response.text}`);
        
    
      } catch (error) {
        console.error("An error occurred:", error);
    }
    
}

main('Name the employee and their role who earns the highest salary.')