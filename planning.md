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
