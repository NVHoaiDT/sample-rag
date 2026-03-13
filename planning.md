### Overview

This is an sample repo that i build to learn RAG technique

#### Tech stacks:

- Client: React (Vite)
- Server: Express
- Database: ChromaDB (for RAG - run using Docker), MongoDB (for other data - run using online atlas)
- AI heplers: Ollama (local)

### Phase 1 - Indexing pipeline - I'm currently in this stage

- Read `Project-Management.csv` from `./indexing-scripts`
- Chunks the text
- Embeds each chunks
- Stores embeddings in ChromaDB

### Phase 2 - RAG Backend

Express endpoint /chat that:

- Takes user message
- Embeds the query
- Similarity-searches ChromaDB (top 3–5 chunks)
- Builds a prompt: "Answer based on this context: [chunks]. Question: [query]"
- Sends to Ollama llama3.2
- Returns answer

### Phase 3 — Chat Frontend + Streaming

- React chat UI
- Connect to your Express backend
- Bonus: add streaming responses (Week 7 topic — res.write() + EventSource)

### Progress tracking:

[x] Phase 1:

````md
────────────────────────────────────────────────────────────
Collection health check
────────────────────────────────────────────────────────────
Collection: "nextjs-docs"
Chunk count: 271
The 'path' argument is deprecated. Please use 'ssl', 'host', and 'port' instead

────────────────────────────────────────────────────────────
SEMANTIC SEARCH
────────────────────────────────────────────────────────────

────────────────────────────────────────────────────────────
Query: "how to install Next.js and create a new app"
────────────────────────────────────────────────────────────
Expected: installation / create-next-app content

[1] ✓ score=0.2256 | 01-installation.mdx ## Create with the CLI The quickest way to create a new Next.js app is using [`create-next-app`](/docs/app/api-reference/cli/create-next-app), which sets up everything automatical...
[2] ✓ score=0.2560 | 01-installation.mdx
Create a new Next.js app and run it locally. ## Quick start 1. Create a new Next.js app named `my-app` 2. `cd my-app` and start the dev server. 3. Visit `http://localhost:3000`. ...
[3] ✓ score=0.2639 | 01-installation.mdx ## Manual installation To manually create a new Next.js app, install the required packages: `bash package="pnpm" pnpm i next@latest react@latest react-dom@latest ` ```bash p...
[4] score=0.2654 | index.mdx
Welcome to the Next.js documentation! This **Getting Started** section will help you create your first Next.js app and learn the core features you'll use in every project. ## Pre...
✓ PASS — relevant chunk in top 4

────────────────────────────────────────────────────────────
Query: "how can i structure my project and organize files in Next.js"
────────────────────────────────────────────────────────────
Expected: project structure / file organization content

[1] score=0.1933 | 02-project-structure.mdx
This page provides an overview of **all** the folder and file conventions in Next.js, and recommendations for organizing your project....
[2] ✓ score=0.2421 | 02-project-structure.mdx ## Organizing your project Next.js is **unopinionated** about how you organize and colocate your project files. But it does provide several features to help you organize your proj...
[3] ✓ score=0.3148 | 02-project-structure.mdx ### Split project files by feature or route This strategy stores globally shared application code in the root `app` directory and **splits** more specific application code into th...
[4] score=0.3184 | 02-project-structure.mdx ### Private folders Private folders can be created by prefixing a folder with an underscore: `_folderName` This indicates the folder is a private implementation detail and should...
✓ PASS — relevant chunk in top 4

────────────────────────────────────────────────────────────
Query: "how many error categories are there"
────────────────────────────────────────────────────────────
Expected: error categories content

[1] score=0.3569 | 10-error-handling.mdx ## Handling expected errors Expected errors are those that can occur during the normal operation of the application, such as those from [server-side form validation](/docs/app/gui...
[2] ✓ score=0.3646 | 10-error-handling.mdx
Errors can be divided into two categories: [expected errors](#handling-expected-errors) and [uncaught exceptions](#handling-uncaught-exceptions). This page will walk you through ho...
[3] score=0.3888 | 10-error-handling.mdx ## Handling uncaught exceptions Uncaught exceptions are unexpected errors that indicate bugs or issues that should not occur during the normal flow of your application. These shou...
[4] score=0.3974 | 10-error-handling.mdx ### Nested error boundaries Next.js uses error boundaries to handle uncaught exceptions. Error boundaries catch errors in their child components and display a fallback UI instead ...
✓ PASS — relevant chunk in top 4

    ....

────────────────────────────────────────────────────────────
Summary
────────────────────────────────────────────────────────────
Passed: 14/14
````

[ ] Phase 2:

- [x] `GET /chat/getChat?message=...` — embeds the user message with `nomic-embed-text` via Ollama and returns the vector
- [ ] Similarity-search ChromaDB (top 3–5 chunks)
- [ ] Build prompt and send to Ollama llama3.2
- [ ] Return answer
