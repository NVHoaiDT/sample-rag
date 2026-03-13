const { ChromaClient } = require('chromadb');
const { OllamaEmbeddings } = require('@langchain/ollama');
const { Chroma } = require('@langchain/community/vectorstores/chroma');

const COLLECTION_NAME = 'nextjs-docs';
const CHROMA_URL = 'http://localhost:8000';
const N_RESULTS = 4;

/*
 * SEMANTIC tests.
 * Each query uses natural language that should map to a specific doc's content.
 * The `match` predicate checks the retrieved chunk's text (not the filename).
 */
const SEMANTIC_CASES = [
   {
      query: 'how to install Next.js and create a new app',
      expect: 'installation / create-next-app content',
      match: (c) =>
         c.toLowerCase().includes('create-next-app') ||
         c.toLowerCase().includes('installation'),
   },
   {
      query: 'how can i structure my project and organize files in Next.js',
      expect: 'project structure / file organization content',
      match: (c) =>
         c.toLowerCase().includes('structure') ||
         c.toLowerCase().includes('organize'),
   },
   {
      query: 'how many error categories are there',
      expect: 'error categories content',
      match: (c) =>
         c.toLowerCase().includes('error') &&
         c.toLowerCase().includes('categories'),
   },
   {
      query: 'which component type is used by default',
      expect: 'default component type content',
      match: (c) =>
         c.toLowerCase().includes('default') &&
         c.toLowerCase().includes('component'),
   },
   {
      query: 'difference between server components and client components',
      expect: 'server and client components explanation',
      match: (c) =>
         c.toLowerCase().includes('server') &&
         c.toLowerCase().includes('client') &&
         c.toLowerCase().includes('component'),
   },
   {
      query: 'how to fetch data from an API in Next.js',
      expect: 'data fetching patterns (fetch, async components)',
      match: (c) =>
         c.toLowerCase().includes('fetch') ||
         c.toLowerCase().includes('data fetching'),
   },
   {
      query: 'how to handle errors and exceptions in routes',
      expect: 'error handling doc (error.tsx, error boundaries)',
      match: (c) => c.toLowerCase().includes('error'),
   },
   {
      query: 'how to add dynamic images',
      expect: 'Next.js Image component usage',
      match: (c) =>
         c.toLowerCase().includes('image') &&
         c.toLowerCase().includes('dynamic'),
   },
   {
      query: 'how to deploy a Next.js application to production',
      expect: 'deploying / production build content',
      match: (c) =>
         c.toLowerCase().includes('deploy') ||
         c.toLowerCase().includes('production'),
   },
   {
      query: 'what is caching and how does it work',
      expect: 'caching strategies in Next.js',
      match: (c) => c.toLowerCase().includes('cach'),
   },
   {
      query: 'how to use server actions to mutate data',
      expect: 'server actions / mutations content',
      match: (c) =>
         c.toLowerCase().includes('server action') ||
         c.toLowerCase().includes('mutation'),
   },
];

/*
 * METADATA FILTER tests.
 * Filter by `source` (the original .mdx filename) to guarantee retrieval
 * from a specific document, then rank by semantic similarity within it.
 */
const FILTERED_CASES = [
   {
      query: 'route handlers and API endpoints',
      expect: 'only chunks from route-handlers doc',
      filter: { source: '15-route-handlers.mdx' },
      match: (c) =>
         c.toLowerCase().includes('route') ||
         c.toLowerCase().includes('handler'),
   },
   {
      query: 'fonts and typography',
      expect: 'only chunks from fonts doc',
      filter: { source: '13-fonts.mdx' },
      match: (c) => c.toLowerCase().includes('font'),
   },
   {
      query: 'how to add CSS styles',
      expect: 'only chunks from css doc',
      filter: { source: '11-css.mdx' },
      match: (c) =>
         c.toLowerCase().includes('css') || c.toLowerCase().includes('style'),
   },
];

function separator(label) {
   const line = '─'.repeat(60);
   console.log(`\n${line}`);
   if (label) console.log(` ${label}`);
   console.log(line);
}

async function runTests() {
   // ── 1. Health check ───────────────────────────────────────────────────────
   separator('Collection health check');
   const chromaClient = new ChromaClient({ host: 'localhost', port: 8000 });
   const collection = await chromaClient.getCollection({
      name: COLLECTION_NAME,
   });
   const count = await collection.count();
   console.log(`Collection: "${COLLECTION_NAME}"`);
   console.log(`Chunk count: ${count}`);
   if (count === 0) {
      console.error('ERROR: Collection is empty. Run index.js first.');
      process.exit(1);
   }

   const embeddings = new OllamaEmbeddings({ model: 'nomic-embed-text' });
   const store = await Chroma.fromExistingCollection(embeddings, {
      collectionName: COLLECTION_NAME,
      url: CHROMA_URL,
   });

   let passed = 0;
   let total = 0;

   async function runCase(query, expect, match, filter) {
      const filterLabel = filter ? ` [filter: ${JSON.stringify(filter)}]` : '';
      separator(`Query: "${query}"${filterLabel}`);
      console.log(`Expected: ${expect}\n`);

      const results = await store.similaritySearchWithScore(
         query,
         N_RESULTS,
         filter,
      );
      results.forEach(([doc, score], i) => {
         const hit = match(doc.pageContent);
         const preview = doc.pageContent.slice(0, 180).replace(/\n/g, ' ');
         console.log(
            `  [${i + 1}] ${hit ? '✓' : ' '} score=${score.toFixed(4)}` +
               ` | ${doc.metadata.source}\n        ${preview}...`,
         );
      });

      total++;
      if (results.some(([doc]) => match(doc.pageContent))) {
         console.log(`  ✓ PASS — relevant chunk in top ${N_RESULTS}`);
         passed++;
      } else {
         console.log(`  ✗ FAIL — no relevant chunk in top ${N_RESULTS}`);
      }
   }

   // ── 2. Semantic tests ─────────────────────────────────────────────────────
   separator('SEMANTIC SEARCH');
   for (const { query, expect, match } of SEMANTIC_CASES) {
      await runCase(query, expect, match, undefined);
   }

   // ── 3. Metadata filter tests ──────────────────────────────────────────────
   separator('METADATA FILTER — restrict to a specific source file');
   for (const { query, expect, match, filter } of FILTERED_CASES) {
      await runCase(query, expect, match, filter);
   }

   separator('Summary');
   console.log(`Passed: ${passed}/${total}`);
}

runTests().catch((err) => {
   console.error(err);
   process.exit(1);
});
