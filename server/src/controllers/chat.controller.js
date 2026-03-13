const { OllamaEmbeddings } = require('@langchain/ollama');
const { Chroma } = require('@langchain/community/vectorstores/chroma');
const { getOllamaResponse } = require('../services/chat.service');

const N_RESULTS = 5;
/**
 * Next step: Build prompt and send to Ollama at port 11434
 * - Build prompt
 * - Send prompt to Ollama
 * - Get response from Ollama
 * - Return response
 */
const cleanChunk = (chunk) => {
   return chunk
      .replace(/```[\s\S]*?```/g, '') // remove code blocks
      .replace(/`[^`]*`/g, (m) => m.slice(1, -1)) // unwrap inline code
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // markdown links → plain text
      .replace(/^#{1,6}\s+/gm, '') // remove heading markers
      .replace(/^\s*[-*>]\s+/gm, '• ') // normalize list/blockquote markers
      .replace(/\*\*([^*]+)\*\*/g, '$1') // remove bold markers
      .replace(/\n{3,}/g, '\n\n') // collapse excessive newlines
      .trim();
};

const buildPrompt = (question, chunks) => {
   const context = chunks
      .map((chunk, i) => `[${i + 1}] ${cleanChunk(chunk)}`)
      .join('\n\n---\n\n');

   return `You are a helpful assistant. Answer the user's question based ONLY on the context provided below.
If the answer cannot be found in the context, say "I don't have enough information to answer that."

<context>
${context}
</context>

<question>
${question}
</question>

Answer:`;
};

const getChat = async (req, res, next) => {
   try {
      const { message } = req.query;

      if (!message || message.trim() === '') {
         const err = new Error('Query param "message" is required');
         err.status = 400;
         return next(err);
      }

      const embeddings = new OllamaEmbeddings({
         model: 'nomic-embed-text',
         baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
      });

      const chroma = await Chroma.fromExistingCollection(embeddings, {
         collectionName: process.env.CHROMA_COLLECTION_NAME || 'nextjs-docs',
         url: process.env.CHROMA_URL || 'http://localhost:8000',
      });

      const similarDocuments = await chroma.similaritySearch(
         message,
         N_RESULTS,
      );
      const chunks = similarDocuments.map((doc) => doc.pageContent);
      const prompt = buildPrompt(message, chunks);
      const answer = await getOllamaResponse(prompt);

      res.status(200).json({
         success: true,
         query: message,
         answer: answer,
         prompt: prompt,
      });
   } catch (err) {
      next(err);
   }
};

const ChatController = {
   getChat,
};

module.exports = ChatController;
