# KnowledgeAI

KnowledgeAI is a document-grounded AI assistant. Create a knowledge base, add text or web pages, then ask questions and receive answers with the retrieved source excerpts.

## Features

- Email/password authentication with Supabase
- Knowledge bases with multiple documents
- Add plain text or extract readable content from a URL
- Gemini embeddings and pgvector similarity search
- RAG chat that uses only the retrieved document context
- Source citations for every answer
- Edit and safely delete knowledge bases
- Responsive, animated SaaS interface

## Stack

- Next.js 16, React 19 and TypeScript
- Tailwind CSS 4
- Supabase Auth and PostgreSQL with pgvector
- Google Gemini API for embeddings and generation

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   GOOGLE_AI_API_KEY=your_gemini_key
   ```

3. Apply the SQL migrations from `supabase/migrations/` in the Supabase SQL Editor.

4. Start the development server:

   ```bash
   npm.cmd run dev
   ```

5. Open http://localhost:3000.

## Verification

```bash
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd run build
```

## Deployment

Deploy to Vercel and add the four environment variables from `.env.local` in the project settings. Apply all Supabase migrations before using the deployed app.
