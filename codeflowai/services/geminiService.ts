import { GoogleGenAI, Type } from "@google/genai";
import type { GeneratedOutput } from '../types';

// The user provided a dummy key. In a real app, this should be a secret.
// As per instructions, using the provided key, but aliasing it to process.env.API_KEY.
// This assumes the environment is set up to provide this variable.
process.env.API_KEY = "AIzaSyDh-1j92SLVLI8G17YSDNdUnE6TdGpF1V0";

if (!process.env.API_KEY) {
    throw new Error("Gemini API key not found in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        algorithm: {
            type: Type.STRING,
            description: 'A step-by-step algorithm explaining the code. Use numbered list format with newlines.',
        },
        flowchart: {
            type: Type.STRING,
            description: 'A string containing the complete Mermaid syntax for the flowchart. Start with "graph TD;". Ensure all nodes and links are valid Mermaid syntax.',
        },
    },
    required: ['algorithm', 'flowchart'],
};

export async function generateFlow(code: string, language: string): Promise<GeneratedOutput> {
    const prompt = `
        You are an expert programmer and software architect. Analyze the following code snippet written in ${language}.

        Code:
        \`\`\`${language}
        ${code}
        \`\`\`

        Your task is to generate two outputs in a strict JSON format:
        1. 'algorithm': A step-by-step, human-readable algorithm explaining the code's logic. Each step should be on a new line, formatted as a numbered list.
        2. 'flowchart': A Mermaid syntax string for a flowchart visualizing the code's control flow.

        **CRITICAL MERMAID SYNTAX RULES:**
        You must follow these rules strictly to ensure the flowchart renders correctly.
        - The flowchart must begin with 'graph TD;'.
        - Use simple, sequential node IDs like N1, N2, N3, etc.
        - **ALL** node text must be enclosed in double quotes. For example: N1["Start"].
        - If any node text contains a double quote character ("), it **MUST** be escaped using the HTML entity '&quot;'. For example, for 'print("hello")', the node text should be "Print &quot;hello&quot;".
        - Use standard shapes:
            - Start/End: (("Text"))
            - Process/Statement: ["Text"]
            - Input/Output: [/"Text"/]
            - Decision/Conditional: {"Text"}
        - Connect nodes with '-->'. Add labels to connections from decision nodes like -->|Yes| and -->|No|.

        Example of valid Mermaid syntax:
        graph TD;
            N1(("Start"));
            N2[/"Input number A"/];
            N3{"Is A > 10?"};
            N4["Print &quot;Greater than 10&quot;"];
            N5(("End"));

            N1 --> N2;
            N2 --> N3;
            N3 -->|Yes| N4;
            N4 --> N5;
            N3 -->|No| N5;

        Now, generate the JSON output for the provided code.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.2,
            },
        });

        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        
        // Basic validation
        if (typeof parsedJson.algorithm !== 'string' || typeof parsedJson.flowchart !== 'string') {
            throw new Error("Invalid JSON structure received from API.");
        }

        return parsedJson as GeneratedOutput;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate flowchart. Please check your code and try again.");
    }
}