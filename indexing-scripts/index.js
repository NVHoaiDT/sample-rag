const path = require('path');
const fs = require('fs');
const { ChromaClient } = require('chromadb');
const { OllamaEmbeddings } = require('@langchain/ollama');
const { Chroma } = require('@langchain/community/vectorstores/chroma');
const { RecursiveCharacterTextSplitter } = require('@langchain/textsplitters');
const { Document } = require('@langchain/core/documents');

const COLLECTION_NAME = 'nextjs-docs';
const DATASET_DIR = path.join(__dirname, 'dataset');
const CHROMA_URL = 'http://localhost:8000';

// ~1000 chars ≈ 200–250 tokens, well within nomic-embed-text's 8192 token limit.
const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 150;

/**
 * Extract YAML frontmatter and return fields + body separately.
 */
function parseFrontmatter(content) {
   const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
   if (!match) return { metadata: {}, body: content };

   const metadata = {};
   for (const line of match[1].split('\n')) {
      const colon = line.indexOf(': ');
      if (colon > 0) {
         const key = line.slice(0, colon).trim();
         const value = line
            .slice(colon + 2)
            .trim()
            .replace(/^["']|["']$/g, '');
         metadata[key] = value;
      }
   }
   return { metadata, body: match[2] };
}

/**
 * Strip MDX-specific syntax that would add noise to embeddings:
 * JSX component tags, JSX comments, import/export statements.
 */
function cleanMdx(text) {
   return text
      .replace(/^(import|export)\s.+$/gm, '') // JS imports/exports
      .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, '') // JSX block comments
      .replace(/<\/[A-Z][a-zA-Z]*>/g, '') // closing JSX tags
      .replace(/<[A-Z][a-zA-Z]*[^>]*>/g, '') // opening JSX tags
      .replace(/\n{3,}/g, '\n\n') // collapse excess blank lines
      .trim();
}

async function main() {
   // ── Step 1: Load and clean all .mdx files ────────────────────────────────
   const files = fs
      .readdirSync(DATASET_DIR)
      .filter((f) => f.endsWith('.mdx'))
      .sort();

   console.log(`Found ${files.length} .mdx files.\n`);

   const rawDocs = files.map((file) => {
      const content = fs.readFileSync(path.join(DATASET_DIR, file), 'utf-8');
      const { metadata, body } = parseFrontmatter(content);
      return new Document({
         pageContent: cleanMdx(body),
         metadata: {
            source: file,
            title: metadata.title ?? file,
            description: metadata.description ?? '',
         },
      });
   });

   // ── Step 2: Split into chunks ─────────────────────────────────────────────
   // Prefer splitting at heading boundaries so each chunk stays on one topic.
   const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: CHUNK_SIZE,
      chunkOverlap: CHUNK_OVERLAP,
      separators: ['\n## ', '\n### ', '\n#### ', '\n\n', '\n', ' '],
   });

   const docs = await splitter.splitDocuments(rawDocs);
   console.log(`Split into ${docs.length} chunks.\n`);
   console.log('Sample chunk 1:');
   console.log(`  source : ${docs[0].metadata.source}`);
   console.log(`  content: ${docs[0].pageContent.slice(0, 200)}...\n`);
   console.log('Sample chunk 2:');
   console.log(`  source : ${docs[1].metadata.source}`);
   console.log(`  content: ${docs[1].pageContent.slice(0, 200)}...\n`);

   // ── Step 3: Reset collection ──────────────────────────────────────────────
   const chromaClient = new ChromaClient({ host: 'localhost', port: 8000 });
   try {
      await chromaClient.deleteCollection({ name: COLLECTION_NAME });
      console.log(`Deleted existing collection "${COLLECTION_NAME}".`);
   } catch {
      // didn't exist yet
   }

   // ── Step 4+5: Embed and store ─────────────────────────────────────────────
   // Chroma.fromDocuments() calls OllamaEmbeddings on each chunk and batch-upserts.
   const embeddings = new OllamaEmbeddings({ model: 'nomic-embed-text' });
   console.log('Embedding chunks and storing in ChromaDB...');

   await Chroma.fromDocuments(docs, embeddings, {
      collectionName: COLLECTION_NAME,
      url: CHROMA_URL,
      collectionMetadata: { 'hnsw:space': 'cosine' },
   });

   console.log(`\nIndexed ${docs.length} chunks into "${COLLECTION_NAME}".`);
}

main().catch((err) => {
   console.error(err);
   process.exit(1);
});
