export const getOllamaResponse = async (prompt) => {
   const ollamaGenerateUrl = `${process.env.OLLAMA_BASE_URL || 'http://localhost:11434'}/api/generate`;
   const ollamaRes = await fetch(ollamaGenerateUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
         model: process.env.OLLAMA_MODEL || 'gemma3:1b',
         prompt,
         stream: false, // set to true if you want streaming
      }),
   });

   if (!ollamaRes.ok) {
      throw new Error(
         `Ollama error: ${ollamaRes.statusText}, Fetched from: ${ollamaGenerateUrl}`,
      );
   }

   const data = await ollamaRes.json();
   return data.response;
};
