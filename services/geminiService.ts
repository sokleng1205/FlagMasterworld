
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getCountryFunFact(countryName: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `ផ្តល់ព័ត៌មានគួរឱ្យចាប់អារម្មណ៍ខ្លីៗ និងគួរឱ្យភ្ញាក់ផ្អើលមួយអំពីប្រទេស ${countryName} ជាភាសាខ្មែរ។ សូមរក្សាវាឱ្យតិចជាង ១៥ ម៉ាត់។ ផ្តោតលើវប្បធម៌ ប្រវត្តិសាស្ត្រ ឬភូមិសាស្ត្រ។`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 200,
      }
    });

    return response.text?.trim() || "ប្រទេសដ៏ស្រស់ស្អាតដែលមានប្រវត្តិសាស្ត្រសម្បូរបែប។";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "ការស្វែងយល់អំពីប្រទេសនេះនឹងបង្ហាញពីភាពអស្ចារ្យនៃវប្បធម៌។";
  }
}

export async function getDeepLearningDetails(countryName: string): Promise<{ history: string, meaning: string }> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `សម្រាប់ប្រទេស ${countryName} សូមផ្តល់៖ 
      1. ប្រវត្តិសង្ខេបមួយឃ្លានៃប្រទេសនេះជាភាសាខ្មែរ។
      2. អត្ថន័យនិមិត្តរូបនៃពណ៌ ឬការរចនាទង់ជាតិរបស់វាជាភាសាខ្មែរ។ 
      ត្រឡប់មកវិញជាវត្ថុ JSON ដែលមាន keys 'history' និង 'meaning'។`,
      config: {
        responseMimeType: "application/json",
      }
    });

    const data = JSON.parse(response.text || "{}");
    return {
      history: data.history || "ឫសគល់បុរាណដែលជួបនឹងការវិវត្តសម័យទំនើប។",
      meaning: data.meaning || "និមិត្តសញ្ញាទង់ជាតិតំណាងឱ្យអត្តសញ្ញាណ និងបេតិកភណ្ឌរបស់ជាតិ។"
    };
  } catch (error) {
    return {
      history: "ប្រទេសនេះមានអតីតកាលដ៏ស្មុគស្មាញ និងរឿងរ៉ាវជាច្រើន។",
      meaning: "ពណ៌របស់ទង់ជាតិច្រើនតែតំណាងឱ្យឈាម សន្តិភាព ឬធនធានធម្មជាតិ។"
    };
  }
}
