import { GoogleGenAI, Type } from "@google/genai";
import { NEET_SYLLABUS } from "../syllabus";
import { AIAnalysisResult } from "../types";

const syllabusContext = JSON.stringify(NEET_SYLLABUS);

export const classifyNote = async (title: string, fileBase64?: string, mimeType?: string): Promise<AIAnalysisResult> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Construct a prompt that asks for classification, summary, and OCR
    const promptText = `
      You are an advanced AI assistant for a NEET medical entrance exam student.
      I have a study document (Image or PDF) with the title: "${title}".

      Tasks:
      1. **Analyze**: Read the title and the visual/text content of the file.
      2. **Classify**: Assign it to one of the 4 Subjects: Physics, Chemistry, Botany, Zoology.
      3. **Map**: Select the EXACT Chapter name from the provided Syllabus List that fits best.
         - Example: A document about "Capacitors" MUST go to "Electrostatic Potential and Capacitance" (Physics), NOT just "Electrostatics".
         - Example: "DNA replication" goes to "Molecular Basis of Inheritance".
      4. **Summarize**: Generate a very short, 1-sentence context/summary (max 20 words) based on the actual content you see.
      5. **OCR**: Extract the main keywords and readable text from the image/document for search indexing.

      Syllabus List:
      ${syllabusContext}

      Response JSON Format:
      {
        "subject": "Physics",
        "chapter": "Electrostatic Potential and Capacitance",
        "summary": "Formula sheet for parallel plate capacitors and dielectrics.",
        "extractedText": "capacitance parallel plate dielectric constant potential energy...",
        "confidence": 0.95
      }
    `;

    const parts: any[] = [{ text: promptText }];

    // Handle Multimodal input
    if (fileBase64 && mimeType) {
       // Clean base64 string
       const base64Data = fileBase64.split(',')[1];
       parts.push({
         inlineData: {
           data: base64Data,
           mimeType: mimeType
         }
       });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: parts
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING, enum: ["Physics", "Chemistry", "Botany", "Zoology"] },
            chapter: { type: Type.STRING },
            summary: { type: Type.STRING },
            extractedText: { type: Type.STRING },
            confidence: { type: Type.NUMBER }
          },
          required: ["subject", "chapter", "summary", "extractedText"]
        }
      }
    });

    if (response.text) {
      const result = JSON.parse(response.text) as AIAnalysisResult;
      // Fallback validation for chapter existence (optional, but good for robustness)
      return result;
    }

    throw new Error("No response from AI");

  } catch (error) {
    console.error("AI Classification Error:", error);
    // Fallback default
    return {
      subject: "Physics",
      chapter: "Experimental Skills",
      summary: "Could not analyze content.",
      extractedText: title,
      confidence: 0
    };
  }
};