import type { Metadata } from 'next';
import ArticleShell from '@/components/ArticleShell';
import { getArticle } from '@/lib/articles';

const article = getArticle('rag-vs-long-context')!;

export const metadata: Metadata = {
  title: article.title,
  description: article.description,
  authors: [{ name: article.author, url: '/author/ali-raza' }],
  alternates: { canonical: article.path },
  openGraph: {
    title: article.title,
    description: article.description,
    type: 'article',
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
    authors: [article.author],
    images: ['/opengraph-image'],
  },
};

export default function RagVsLongContextArticle() {
  return (
    <ArticleShell article={article}>
      <div className="mb-10 rounded-xl border border-blue-100 bg-blue-50 p-5 text-slate-700">
        <strong className="text-blue-700">TL;DR — </strong>
        Long context is a good starting point when the source set is small, stable, and fits
        comfortably in the model’s context window. Retrieval-augmented generation (RAG) is useful
        when the corpus is larger, changes often, or needs access filtering and source selection.
        Neither approach guarantees grounded answers: measure retrieval and answer quality on
        questions your users actually ask.
      </div>

      <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
        <h2>The decision is about the knowledge lifecycle</h2>
        <p>
          Teams often compare RAG and long-context prompting as if one must replace the other.
          The more useful question is how the information behaves. Is it a small reference pack
          that changes once a quarter, or a large collection of customer records that changes
          every minute? Can each request include the full source material, or must the system
          select a few relevant pieces? Does the answer need to show where a claim came from?
        </p>
        <p>
          Long context means placing a substantial amount of source text directly into a model
          request. RAG typically retrieves a subset of a larger corpus and adds that material to
          the request. A retrieval system often includes ingestion, chunking, indexing, search,
          access checks, ranking, and source tracking—not just a vector database.
        </p>

        <h2>When a long-context prompt is enough</h2>
        <p>
          Start with a direct prompt when the source set is modest and can be supplied reliably.
          For example, a support assistant may need a short product guide and a current policy
          document. Including those sources can be simpler than building a pipeline whose
          retrieval errors are harder to diagnose than the original problem.
        </p>
        <p>
          This approach also keeps the data path easier to reason about: you know what material
          the model received for that request. It can be a strong baseline for a prototype and a
          useful comparison point for a future retrieval system. But “the model accepts a large
          context window” does not mean every request should include every document. Large
          prompts can increase latency and cost, and relevant facts can be harder to locate among
          unrelated passages.
        </p>

        <h2>When retrieval is worth the extra system</h2>
        <p>
          RAG becomes attractive when the knowledge base is too large to include in full, when
          documents have different update schedules, or when queries should draw from only a
          specific subset. Retrieval can also make it easier to attach source references and
          apply permission filters before the model sees the results.
        </p>
        <p>
          The trade-off is operational complexity. A wrong answer may start with a stale index,
          a poor chunk boundary, a weak query, a missing exact-match search, a bad ranker, or an
          answer that ignores useful evidence. You need to inspect the retrieved passages, not
          only the generated response. RAG does not make hallucinations impossible; it gives the
          application a way to supply relevant evidence that must still be checked.
        </p>

        <h2>A practical comparison</h2>
        <ul>
          <li>
            <strong>Small, stable source pack:</strong> try long context first and measure answer
            quality, cost, and latency.
          </li>
          <li>
            <strong>Large or frequently updated corpus:</strong> consider retrieval, with an
            explicit refresh and deletion process.
          </li>
          <li>
            <strong>Per-user or per-tenant data:</strong> enforce authorization before retrieved
            content is placed into model context.
          </li>
          <li>
            <strong>Exact identifiers and names:</strong> include keyword or metadata search;
            semantic similarity alone can miss exact matches.
          </li>
          <li>
            <strong>Auditable answers:</strong> preserve source IDs and show citations that map
            back to the retrieved material.
          </li>
        </ul>
        <p>
          These are starting points, not hard rules. A hybrid system can use a short stable
          policy in every prompt and retrieve changing product or account information as needed.
          A task may also need no external context at all.
        </p>

        <h2>Chunking is a product decision, not just an index setting</h2>
        <p>
          A retrieval result is only useful if a passage preserves enough meaning to answer the
          question. Splitting every document at the same character count can separate a heading
          from its explanation, break a table into unrelated fragments, or cut a procedure
          between steps. Keep structural metadata such as document title, section, version, and
          update time alongside each chunk. For some corpora, a short parent section can provide
          context around a smaller match.
        </p>
        <p>
          Start with a simple chunking strategy and inspect what it returns for representative
          questions. Add overlap, parent-child retrieval, query rewriting, or reranking only when
          an evaluation shows a specific miss. These techniques are not automatic upgrades:
          overlap can duplicate text, rewriting can remove an exact identifier, and reranking
          adds another model call and latency. Measure each change against the same examples.
        </p>
        <p>
          Ingestion deserves equal attention. Decide how the index handles changed documents,
          deleted files, duplicate copies, and failed parsing. A retrieval system can return an
          answer that was once correct but is now stale if updates do not propagate. Attach a
          source version or timestamp so the application can explain which material informed an
          answer and remove old material when its access or retention status changes.
        </p>

        <h2>Build a minimal retrieval path</h2>
        <p>
          A basic RAG pipeline ingests documents, splits them into searchable passages, creates
          an index, retrieves candidates for a question, and supplies selected passages to the
          model. Start with straightforward chunking and a small set of evaluation questions
          before adding query rewriting, reranking, or contextual summaries. Extra stages can
          improve a measured problem, but each one also adds latency and another place to fail.
        </p>
        <pre><code>{`async function answerQuestion(user, question) {
  const candidates = await searchIndex.query(question, { limit: 20 });
  const permitted = await filterByAccess(user, candidates);
  const sources = rerank(question, permitted).slice(0, 5);

  if (sources.length === 0) {
    return { answer: 'I could not find a relevant source.', citations: [] };
  }

  return generateGroundedAnswer({ question, sources });
}`}</code></pre>
        <p>
          This is illustrative pseudocode. In a real system, access filtering must be enforced
          by trusted application logic, not delegated to the model. The answer generator should
          be instructed to distinguish supported facts from missing information, and citations
          should refer to source IDs the application can verify.
        </p>

        <h2>Evaluate retrieval separately from generation</h2>
        <p>
          Prepare questions with known relevant documents. First ask whether the retriever found
          the evidence; then evaluate whether the answer used it correctly. If a key passage is
          absent, changing the answer prompt is unlikely to repair the root cause. If the right
          evidence is present but the answer makes an unsupported claim, investigate the
          generation instructions and answer checks.
        </p>
        <p>
          Include questions with no answer in the corpus, stale versions, conflicting documents,
          exact IDs, paraphrases, and permissions that exclude otherwise relevant material. Track
          retrieval coverage, source relevance, answer correctness, citation accuracy, latency,
          and cost. Review representative failures manually; a single aggregate score can hide
          problems in a particular document type or user group.
        </p>

        <h2>Keep information secure and current</h2>
        <p>
          Retrieval can leak data if authorization is applied after sensitive passages are
          retrieved or placed in shared caches. Scope indexes, filter by the authenticated
          principal, and test that one user cannot retrieve another user’s records. Track source
          versions, remove deleted material from derived indexes, and decide how cached answers
          are invalidated when source permissions change.
        </p>
        <p>
          Choose the simplest approach that meets measured needs. A working long-context baseline
          gives you a reference point; a retrieval pipeline earns its complexity when it
          improves evidence selection, freshness, access control, or operating cost for your
          workload.
        </p>
        <p>
          A useful experiment is to take the same set of questions and compare three conditions:
          no external context, the full small reference set, and retrieved passages. Track which
          questions each condition answers correctly, where the evidence came from, and how much
          latency and cost it adds. That experiment is more actionable than choosing a pattern
          because it is currently fashionable.
        </p>
        <p>
          To sketch a token allocation, try the{' '}
          <a href="/tools/context-window-planner">Context Window Planner</a>. To estimate text
          boundary effects before building an index, try the{' '}
          <a href="/tools/rag-chunk-visualizer">RAG Chunk Visualizer</a>. Compare a measured
          workload with editable prices in the{' '}
          <a href="/tools/llm-cost-calculator">LLM API Cost Calculator</a>.
        </p>

        <h2>References</h2>
        <ul>
          <li>
            <a href="https://www.anthropic.com/research/contextual-retrieval" target="_blank" rel="noopener noreferrer">
              Anthropic: Contextual Retrieval
            </a>
          </li>
          <li>
            <a href="https://docs.cloud.google.com/architecture/rag-capable-gen-ai-app-using-vertex-ai" target="_blank" rel="noopener noreferrer">
              Google Cloud: RAG application architecture
            </a>
          </li>
        </ul>
      </div>
    </ArticleShell>
  );
}
