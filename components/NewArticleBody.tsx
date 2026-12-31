import type { ReactNode } from 'react';
import ProductionArticleBody, { productionArticleSlugs } from '@/components/ProductionArticleBody';
import MarkdownArticleBody from '@/components/MarkdownArticleBody';
import { getArticle } from '@/lib/articles';

type ArticleSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  code?: string;
};

type ArticleContent = {
  takeaway: string;
  sections: ArticleSection[];
  faqs: { question: string; answer: ReactNode }[];
  references: { title: string; url: string }[];
  related?: { title: string; href: string }[];
};

const articleContent: Record<string, ArticleContent> = {
  'what-are-ai-agents': {
    takeaway:
      'An AI agent is a software system that uses a model to interpret a goal, choose from bounded actions, observe results, and continue until it can respond or must stop. The model is one component; tools, state, policy, and execution controls make the system useful.',
    sections: [
      {
        heading: 'A practical definition of an AI agent',
        paragraphs: [
          'The word “agent” is used for systems with very different capabilities. For a useful engineering definition, look for a loop: the application gives a model a task and available actions, receives a decision, runs an allowed action, and feeds the result back so the model can decide what to do next. A single model response that never acts is usually better described as a model call than an agent.',
          'This definition does not imply consciousness or independent authority. The model predicts outputs; ordinary software decides what is actually executed, which credentials are used, what data is visible, and when the loop ends. Keeping that distinction clear helps teams avoid giving model-generated text more trust than it deserves.',
        ],
      },
      {
        heading: 'The core components',
        paragraphs: [
          'A production agent is a composition of familiar parts. The model interprets instructions and proposes a next step. Tools expose narrowly scoped operations such as searching documentation or creating a draft. State carries the request, previous results, and workflow status. A controller handles validation, permissions, timeouts, retries, and stopping conditions.',
          'The surrounding application also owns user experience and observability. It should show when an action is pending, distinguish a completed action from a proposed one, and record enough structured events to explain what happened without logging secrets or unnecessary personal data.',
        ],
        bullets: [
          'Model: produces a response or a proposed tool call.',
          'Tools: perform explicit read or write operations outside the model.',
          'State: keeps the data needed for the current workflow.',
          'Policy: checks identity, permissions, input constraints, and approval requirements.',
          'Controller: limits steps, handles failures, and decides when execution is complete.',
        ],
      },
      {
        heading: 'The agent loop, step by step',
        paragraphs: [
          'A common loop starts with a user request and a policy-filtered list of tools. The model returns either a user-facing answer or a structured request to call a tool. The application validates that request, checks authorization independently, runs the operation, validates and trims the result, and then gives the relevant result back to the model. The loop ends when the model responds without another action or a safety and resource limit is reached.',
          'Every step needs a budget. A maximum number of tool calls, a deadline, and a token or cost ceiling prevent an ambiguous task from running indefinitely. For side effects, such as sending a message or changing an account, require a confirmation step when appropriate and make repeated requests safe with an idempotency strategy.',
        ],
        code: `while (steps < MAX_STEPS && !deadlineExceeded()) {
  const proposal = await model.respond(state, allowedTools);
  if (proposal.kind === 'final') return proposal.text;

  const tool = registry.get(proposal.name);
  if (!tool || !policy.canRun(user, tool)) throw new Error('Not allowed');

  const input = tool.schema.parse(proposal.arguments);
  const result = await tool.run(input, { userId: user.id });
  state = addValidatedResult(state, result);
}
throw new Error('Agent stopped at its execution limit');`,
      },
      {
        heading: 'Agent, workflow, or simple model call?',
        paragraphs: [
          'Use the least autonomous design that meets the requirement. If the sequence is known—validate an order, call a service, and format the result—a deterministic workflow is easier to test than asking a model to choose each step. A model call is a good fit for a bounded transformation such as classifying text. An agent is useful when the next step genuinely depends on information discovered during execution.',
          'Autonomy introduces uncertainty, latency, cost, and more failure paths. A system that can select tools also needs stronger authorization boundaries and a way to inspect its decisions. Avoid adopting an agent framework simply because it is fashionable; begin with the user’s task and compare the smallest viable implementation.',
        ],
      },
      {
        heading: 'Where agents help—and where they struggle',
        paragraphs: [
          'Agents can be useful for research across several approved sources, triaging incoming requests, preparing a change for human review, or following a task whose exact steps depend on intermediate results. In each case, the application should make success criteria observable and limit the scope of available actions.',
          'They are a poor fit when the task has a strict deterministic answer, when errors are expensive and cannot be reviewed, or when the model lacks reliable access to the facts needed. A fluent explanation is not proof that the underlying operation succeeded. Verify results against the source system and expose uncertainty honestly.',
        ],
        bullets: [
          'Test success, refusal, malformed tool arguments, empty results, and timeouts.',
          'Keep read-only tools separate from tools that mutate data.',
          'Check authorization in the service that owns the data, not only in a prompt.',
          'Track completion rate, tool errors, latency, and cost against a fixed evaluation set.',
        ],
      },
      {
        heading: 'A safe starting architecture',
        paragraphs: [
          'Start with one narrow task, one or two tools, synthetic data, and a human review step for any external action. Write down what the model may decide and what ordinary application code must enforce. Then test expected behavior and adversarial inputs before expanding access.',
          'For agent workflows that need persistent state or explicit branching, graph-based orchestration can make transitions clearer. For a basic bounded loop, a small controller may be enough. In either case, keep authorization, schema validation, and side-effect handling outside model instructions.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does an AI agent always need multiple tools?',
        answer:
          'No. One well-scoped tool can be enough. The defining feature is the model-guided loop and ability to take actions, not a minimum tool count.',
      },
      {
        question: 'Is an agent the same as an automation workflow?',
        answer:
          'Not necessarily. A workflow can be fully deterministic, while an agent uses a model to choose some next steps. Many useful systems combine both patterns.',
      },
    ],
    references: [
      { title: 'LangGraph overview and orchestration concepts', url: 'https://docs.langchain.com/oss/python/langgraph/overview' },
      { title: 'OpenAI guide to building agents', url: 'https://platform.openai.com/docs/guides/agents' },
    ],
    related: [
      { title: 'Designing reliable error handling for AI agent workflows', href: '/blog/reliable-ai-agent-error-handling' },
      { title: 'Eval-driven development for AI agents', href: '/blog/eval-driven-development-ai-agents' },
      { title: 'types of AI agents', href: '/agents' },
    ],
  },
  'mcp-explained-for-developers': {
    takeaway:
      'The Model Context Protocol (MCP) is an open protocol for connecting AI applications to external tools and context. It standardizes messages and capability discovery; it does not make a server trustworthy or replace application authorization.',
    sections: [
      {
        heading: 'The problem MCP addresses',
        paragraphs: [
          'An AI product often needs to connect to files, issue trackers, databases, and internal services. Without a shared protocol, each application and each service can require a custom adapter. MCP provides a common client-server interface so compatible hosts can connect to compatible servers.',
          'The protocol is an integration boundary, not a magic data connector. A host still decides which servers to use and what context to expose; a server still implements its own business rules and security. Interoperability can reduce repeated plumbing, but it does not guarantee identical features across all implementations.',
        ],
      },
      {
        heading: 'Host, client, and server',
        paragraphs: [
          'The host is the AI application the person interacts with. It manages the model, user experience, and connections. An MCP client inside that host communicates with a particular server. The server exposes capabilities and performs the work behind them. Keeping these roles separate helps locate responsibility when data crosses a boundary.',
          'A server may run locally as a child process or remotely over a network transport. Local execution means reviewing the program, its arguments, inherited environment, and filesystem permissions. A remote connection adds endpoint identity, network, and authentication considerations. Neither deployment style is automatically safe.',
        ],
        bullets: [
          'Tools: operations the host may invoke, often with structured inputs.',
          'Resources: context that a host can retrieve or present to the model.',
          'Prompts: reusable prompt templates that a client may expose.',
          'Transport: the mechanism used to exchange protocol messages.',
        ],
      },
      {
        heading: 'What happens during a tool call',
        paragraphs: [
          'A client first learns what a server supports, then the host can decide which capabilities are appropriate for the current user and task. The model may propose a tool call with arguments. The host validates that proposal and sends an authorized request through the client. The server executes its implementation and returns a result, which the host may pass back to the model.',
          'The model’s selection is not authorization. A server should validate inputs and enforce permissions against the authenticated identity at the point where it reads or changes data. The host should also screen available tools, limit output, and require confirmation for consequential actions.',
        ],
        code: `// Conceptual flow; exact APIs depend on the MCP SDK.
const tool = await client.getTool('search_docs');
const input = tool.inputSchema.parse(modelProposal.arguments);

if (!policy.canSearch(user, input.collection)) {
  throw new Error('Search is not permitted');
}

const result = await client.callTool(tool.name, input);
return validateAndLimit(result);`,
      },
      {
        heading: 'Connecting an MCP server responsibly',
        paragraphs: [
          'Before adding a server, identify its operator, source, update process, data access, and side effects. For a local server, inspect the executable and environment it inherits. For a remote server, verify the endpoint and follow its documented authentication model. Use a test identity and synthetic data while evaluating it.',
          'Grant only the needed capabilities. A server that can read support tickets does not necessarily need permission to send replies or change account settings. Keep secrets out of prompts and model-visible responses, use scoped credentials where supported, and make revocation straightforward.',
        ],
      },
      {
        heading: 'Design and test the integration boundary',
        paragraphs: [
          'Good tool definitions have clear names, narrow purposes, bounded inputs, and descriptions of side effects. Avoid catch-all tools with arbitrary commands or an unrestricted action string. Validate schemas, reject unexpected fields, add timeouts, and return only the information the next step needs.',
          'Test more than a successful connection. Try missing or expired credentials, malformed arguments, unauthorized records, oversized responses, server timeouts, and duplicate requests. Treat returned text as untrusted data: a document or tool result must not override application policy.',
        ],
        bullets: [
          'Separate read operations from writes and privileged actions.',
          'Enforce tenant and object permissions in the service that owns the data.',
          'Use a human checkpoint for publishing, deleting, or financial actions.',
          'Log identifiers and outcomes, but redact credentials and sensitive payloads.',
        ],
      },
      {
        heading: 'When MCP is useful',
        paragraphs: [
          'MCP is most useful when an application needs reusable integrations across compatible hosts, or when a team wants a standard interface for tools and context. A direct API integration may be simpler when one application connects to one service and there is no need for protocol interoperability.',
          'Do not choose MCP as a substitute for API design, data governance, or security review. Choose it when the shared protocol solves a real integration problem, then test the exact host-server combination and capabilities you intend to deploy.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does MCP execute actions without the host?',
        answer:
          'An MCP server implements capabilities, but a host or client initiates requests. The host should govern which capabilities are available and under what user authorization.',
      },
      {
        question: 'Are MCP tools the same as model function calling?',
        answer:
          'They are related but distinct. A model API can represent a tool call, while MCP defines a reusable client-server protocol for discovering and invoking capabilities. They can be used together.',
      },
      {
        question: 'What is an MCP server?',
        answer:
          "An MCP server exposes tools, resources, and prompts to an AI application through the Model Context Protocol. The host application connects, discovers the server's capabilities, and lets the model call its tools during a task.",
      },
      {
        question: 'What are some examples of MCP servers?',
        answer:
          'Common examples include filesystem servers for local files, database servers for querying data, Git servers for repositories, and fetch or search servers for web content. Our open source MCP servers list groups practical options by job.',
      },
      {
        question: 'How do I add an MCP server to my client?',
        answer: (
          <>
            Add the server&apos;s command or URL to your client&apos;s MCP configuration JSON,
            including any environment variables it needs, then restart the client. The
            free <a href="/tools/mcp-config-generator">MCP Config Generator</a> on this site
            builds that JSON for common clients.
          </>
        ),
      },
      {
        question: 'Are MCP servers secure?',
        answer:
          'The protocol itself does not make a server safe. Security comes from scoping: run only servers you trust, grant narrow permissions, prefer read-only or project-scoped credentials, and confirm before write or delete actions.',
      },
    ],
    references: [
      { title: 'Official Model Context Protocol introduction', url: 'https://modelcontextprotocol.io/introduction' },
      { title: 'MCP architecture concepts', url: 'https://modelcontextprotocol.io/docs/learn/architecture' },
      { title: 'MCP specification', url: 'https://modelcontextprotocol.io/specification' },
    ],
    related: [
      { title: 'MCP security for developers', href: '/blog/mcp-security-for-developers' },
      { title: 'MCP Config Generator', href: '/tools/mcp-config-generator' },
      { title: 'best open source MCP servers', href: '/mcp-servers' },
    ],
  },
  'rag-vs-fine-tuning': {
    takeaway:
      'RAG supplies selected external information at inference time; fine-tuning changes model behavior through training. Use retrieval for changing or source-grounded knowledge, fine-tuning for repeated behavior or format patterns, and evaluate before combining them.',
    sections: [
      {
        heading: 'Two different ways to adapt an LLM',
        paragraphs: [
          'Retrieval-augmented generation (RAG) searches an external collection for relevant material and includes selected passages in a model request. The source documents can be updated without retraining the base model. The answer can be grounded in retrieved content, although retrieval quality and the model’s use of that content still need evaluation.',
          'Fine-tuning uses example data to update a model’s learned parameters. It can help the model follow a style, format, or task pattern more consistently. It is not a convenient way to make frequently changing facts current: new knowledge may require another training cycle, and memorization is not a dependable retrieval mechanism.',
        ],
      },
      {
        heading: 'Choose by the failure you need to fix',
        paragraphs: [
          'If the model lacks access to a changing policy manual, product catalog, or private knowledge base, retrieval is a natural first experiment. If the model understands the facts but repeatedly misses a stable output convention or specialized task behavior, fine-tuning may be worth testing. A prompt or deterministic post-processing step may be enough for simpler cases.',
          'Write down the target failure and assemble representative test cases before choosing a technique. Otherwise, a project can add a vector database or training pipeline without proving that it improves the actual user outcome.',
        ],
        bullets: [
          'Knowledge freshness and source attribution usually favor retrieval.',
          'Consistent behavior on a stable, repeated task may justify fine-tuning.',
          'Strict output shape is often better handled with schema constraints and validation.',
          'Sensitive data requires access controls regardless of the adaptation method.',
        ],
      },
      {
        heading: 'Compare the operational trade-offs',
        paragraphs: [
          'RAG adds an ingestion and retrieval pipeline: document parsing, chunking, embeddings or search indexes, permissions, ranking, and monitoring. Its answers depend on finding the right material and fitting it into the context budget. You can inspect retrieved passages, which makes some failures easier to diagnose.',
          'Fine-tuning adds training-data curation, quality checks, model-version management, and repeatable evaluation. It may reduce prompt complexity for a narrow behavior, but it does not ensure factual correctness or replace runtime authorization. Both approaches can add cost and maintenance; neither should be adopted without a baseline.',
        ],
      },
      {
        heading: 'A practical decision process',
        paragraphs: [
          'Begin with a small, labeled evaluation set that reflects real inputs, edge cases, and the cost of mistakes. Test a strong prompt baseline. For knowledge gaps, add retrieval and record whether the correct evidence was found and whether the answer used it. For consistent task behavior, compare fine-tuning against the same examples and held-out cases.',
          'Measure quality by task, not by a single average. Include citation correctness or source coverage for RAG, and format compliance and generalization for fine-tuning. Track latency, operational effort, data exposure, and the cost of updating the system.',
        ],
      },
      {
        heading: 'When combining RAG and fine-tuning makes sense',
        paragraphs: [
          'A combination can be useful when the system needs both current private knowledge and a stable specialized response pattern. Retrieval supplies evidence; a tuned model may improve how it interprets or formats that evidence. But adding two moving parts increases evaluation and debugging work, so establish the contribution of each separately before combining them.',
          'Keep factual claims tied to retrieved sources where required. Do not rely on fine-tuning to bypass document-level permissions. The retrieval layer must filter results for the current user before any content is sent to the model.',
        ],
      },
      {
        heading: 'Common mistakes',
        paragraphs: [
          'A common mistake is choosing fine-tuning because a prompt is large or because the model made one factual error. First determine whether the issue is missing evidence, ambiguous instructions, poor retrieval, or a workflow bug. Another mistake is evaluating only examples used to train or tune the system; that measures recall of the examples, not generalization.',
          'For RAG, inspect the retrieved context rather than blaming the model for every wrong answer. For fine-tuning, keep a held-out set and compare against a baseline. In both cases, protect private data, version the pipeline, and make rollback possible.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can fine-tuning teach a model private company facts?',
        answer:
          'It can encode examples, but it is usually a poor source of frequently updated or permission-sensitive knowledge. Retrieval offers clearer update and access-control points.',
      },
      {
        question: 'Should I build RAG before trying a prompt?',
        answer:
          'Not automatically. Start with the simplest baseline that can answer the task, then use an evaluation set to show where retrieval or fine-tuning improves it.',
      },
    ],
    references: [
      { title: 'Microsoft Azure architecture guidance for RAG', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-solution-design-and-evaluation-guide' },
      { title: 'OpenAI model optimization and fine-tuning guide', url: 'https://platform.openai.com/docs/guides/model-optimization' },
    ],
    related: [{ title: 'RAG vs. long context: choosing a knowledge strategy', href: '/blog/rag-vs-long-context' }],
  },
  'how-vector-databases-work': {
    takeaway:
      'A vector database stores numeric representations alongside records and searches for vectors near a query vector. It can support semantic retrieval, but useful results also depend on embedding choice, metadata filters, index settings, and evaluation.',
    sections: [
      {
        heading: 'From text to vectors',
        paragraphs: [
          'An embedding model maps an input such as a sentence or document passage to a list of numbers. Inputs with related meaning may have vectors that are near each other under a chosen distance measure. The vector is a representation for comparison, not a human-readable summary and not a guarantee that two texts mean the same thing.',
          'An indexed record usually needs more than a vector: keep the original text or a stable reference, an identifier, and metadata such as tenant, document, language, or timestamp. The application uses that metadata to filter, display, update, and secure results.',
        ],
      },
      {
        heading: 'Similarity search and distance measures',
        paragraphs: [
          'Given a query vector, a search engine ranks stored vectors using a measure such as cosine similarity, dot product, or Euclidean distance. Which measure is appropriate depends on the embedding model and how it is trained or normalized. Compare results using the model’s recommended metric rather than selecting one based on a chart or a default setting.',
          'The nearest vector is only nearest in the index’s mathematical space. It may still be irrelevant to the user’s intent. Add keyword search or structured filters when exact identifiers, dates, product codes, or permissions matter.',
        ],
      },
      {
        heading: 'Why indexes use approximations',
        paragraphs: [
          'An exact search can compare a query with every stored vector. That can become expensive as the collection grows. Approximate nearest-neighbor (ANN) indexes organize the search space to find likely neighbors faster, trading some recall for speed and memory.',
          'Index families and tuning parameters have different trade-offs. Measure recall, latency, memory, and update cost on representative data. A configuration that is fast on a tiny sample may behave differently at production scale or after the collection changes.',
        ],
        bullets: [
          'Recall: how often relevant expected records appear in the results.',
          'Latency: time to return the ranked results at realistic load.',
          'Filter selectivity: how metadata constraints affect search behavior.',
          'Freshness: how quickly inserts, updates, and deletes affect retrieval.',
        ],
      },
      {
        heading: 'Metadata filters are part of correctness',
        paragraphs: [
          'A user asking a question about a product is not automatically allowed to see every matching product record. Apply tenant, document, and user permissions as part of retrieval, before content reaches a model or user. Hiding a result in the interface after it has already entered the prompt is too late.',
          'Metadata filtering also improves relevance. A search can restrict by product version, language, date range, or document type before ranking. Keep filter fields normalized and indexed where needed; inconsistent metadata can silently make valid content undiscoverable.',
        ],
      },
      {
        heading: 'When a vector database is and is not needed',
        paragraphs: [
          'A vector store is useful when semantic similarity across a sizeable collection is central to the application, and when the system needs persistence, filtering, indexing, or operational controls for those vectors. For a small prototype, a local library or an existing database extension may be enough.',
          'Do not add a specialized database just because the application uses embeddings. Existing search, relational, or document databases may already support the needed query. Compare the operational burden, backup and deletion behavior, access controls, and integration needs—not just benchmark speed.',
        ],
      },
      {
        heading: 'Evaluate the retrieval system end to end',
        paragraphs: [
          'Create a test set of queries with relevant documents labeled by someone who understands the domain. Measure whether the expected evidence is retrieved in the top results, and then inspect how the application uses those results. For a RAG application, retrieval quality and answer quality are separate parts of the pipeline.',
          'Include hard negatives, paraphrases, short queries, ambiguous terms, and access-controlled records. Monitor index freshness and failed searches after launch. Revisit chunking, embeddings, filters, and ranking as the source collection evolves.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does a vector database understand meaning?',
        answer:
          'The embedding model creates a numeric representation, and the database compares vectors. This can approximate semantic similarity, but it does not reason about truth or user intent.',
      },
      {
        question: 'Can vector search replace keyword search?',
        answer:
          'Often it should complement rather than replace it. Exact names, identifiers, and phrases may work better with lexical search, while hybrid retrieval can combine both signals.',
      },
    ],
    references: [
      { title: 'pgvector: vector similarity search for PostgreSQL', url: 'https://github.com/pgvector/pgvector' },
      { title: 'Microsoft guidance on generating embeddings for RAG', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-generate-embeddings' },
    ],
    related: [{ title: 'Embeddings for semantic search', href: '/blog/embeddings-for-semantic-search' }],
  },
  'ai-agent-memory-explained': {
    takeaway:
      'Agent “memory” can mean conversation history, workflow state, durable facts, or the context assembled for one model call. Choose the smallest form that preserves useful information, with explicit controls for privacy, retention, correction, and deletion.',
    sections: [
      {
        heading: 'Memory is not one storage layer',
        paragraphs: [
          'A model call receives a bounded context, not an unlimited personal memory. An application may keep recent messages in a conversation, store workflow state between steps, and separately save selected facts for future sessions. These are different data with different lifetimes and access rules.',
          'Working context is the set of instructions and information placed into one request. Short-term state usually supports an active thread or task. Long-term memory persists across sessions, often as a user preference, a summary, or a searchable record. Treating all three as “the transcript” makes privacy and retrieval harder to reason about.',
        ],
        bullets: [
          'Working context: what the model can use in this inference step.',
          'Thread history: recent conversation needed for continuity.',
          'Workflow state: structured progress and tool results for a task.',
          'Persistent memory: selected information retained beyond a session.',
        ],
      },
      {
        heading: 'Decide what deserves persistence',
        paragraphs: [
          'Not every detail should be saved. A persistent preference may make future sessions better, while a one-time address, health detail, or copied secret may be unnecessary and sensitive. Define what the product remembers, why it is useful, how long it remains, and how the user can inspect or remove it.',
          'Prefer storing compact, attributable facts over raw transcripts when the task only needs preferences or prior decisions. Keep provenance and timestamps so a stale or disputed fact can be corrected. Separate user-specific memory from shared organizational knowledge and enforce access boundaries in storage queries.',
        ],
      },
      {
        heading: 'Retrieval is as important as storage',
        paragraphs: [
          'A large memory collection does not help if the system cannot retrieve the right item. Retrieval may use structured keys, recency, explicit importance, semantic search, or a combination. The method should match the question: exact account settings are often better looked up by key than by approximate similarity.',
          'Fetch only information relevant to the current request. Filter by user and workspace before ranking or sending any content to the model. Summaries can reduce context size, but they can omit nuance; preserve links to source events when a summary must be checked.',
        ],
      },
      {
        heading: 'A simple memory lifecycle',
        paragraphs: [
          'A memory pipeline can identify candidate facts, apply a policy, store approved information with metadata, retrieve a small set for a later task, and let the user inspect or correct it. Automated extraction should not silently turn every model inference into permanent data. Explicit consent may be needed depending on the product and data involved.',
          'Use expiration or review rules for facts that can become outdated. When a user corrects a preference, update or supersede the old value rather than returning conflicting records. Deletion should cover derived summaries and indexes as well as the original item where applicable.',
        ],
        code: `type MemoryRecord = {
  ownerId: string;
  value: string;
  source: string;
  createdAt: string;
  expiresAt?: string;
  sensitivity: 'ordinary' | 'restricted';
};`,
      },
      {
        heading: 'Risks and safeguards',
        paragraphs: [
          'Memory can preserve incorrect statements, expose one user’s data to another, or give prompt-injection content lasting influence. Treat stored text as untrusted input. Validate the source, constrain who may write and read it, and do not let retrieved instructions override system policy or authorization.',
          'Keep access logging and retention proportional to the product’s needs. Avoid placing secrets or credentials in memory. Give users a clear way to see what the assistant remembers, correct inaccurate entries, and request deletion.',
        ],
        bullets: [
          'Partition by authenticated user, tenant, and purpose.',
          'Keep provenance, timestamps, and a deletion path.',
          'Retrieve narrowly and validate memory before use.',
          'Test stale facts, conflicting facts, and cross-user isolation.',
        ],
      },
      {
        heading: 'Start with a small design',
        paragraphs: [
          'For a first version, keep the current conversation in short-lived state and add one explicit persistent preference only if a real use case needs it. Make the data model and retention policy visible to the user. Test whether persistence improves task completion enough to justify the extra complexity.',
          'Memory is a product feature, not a model setting. Its quality depends on selection, retrieval, lifecycle, and user control. An agent that remembers less but accurately and transparently can be more useful than one that stores everything.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is the full conversation the agent’s long-term memory?',
        answer:
          'It can be stored, but a transcript is not automatically useful memory. Most applications should select, summarize, or retrieve only what a future task needs.',
      },
      {
        question: 'Should vector search power all agent memory?',
        answer:
          'No. Structured keys and workflow state are often more reliable for exact facts. Semantic search is one retrieval option for unstructured collections.',
      },
    ],
    references: [
      { title: 'LangGraph memory concepts', url: 'https://docs.langchain.com/oss/python/langgraph/add-memory' },
      { title: 'AWS Prescriptive Guidance: memory-augmented agents', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-patterns/memory-augmented-agents.html' },
    ],
    related: [{ title: 'Context windows and retrieval strategies', href: '/blog/rag-vs-long-context' }],
  },
  'embeddings-for-semantic-search': {
    takeaway:
      'An embedding maps text to a numeric vector that can be compared with other vectors. Semantic search uses those comparisons to find conceptually related passages, but quality depends on the model, data, query design, filters, and how results are evaluated.',
    sections: [
      {
        heading: 'What an embedding represents',
        paragraphs: [
          'An embedding model turns text into a fixed-length list of numbers. During training, the model learns representations that make some relationships measurable in vector space. Similarity can help find a passage that expresses the same idea in different words, even when it does not share the exact query terms.',
          'A vector is not a transparent explanation of meaning. You generally cannot inspect one coordinate and conclude that it represents a particular concept. Treat embeddings as model-specific features for a retrieval task, not as a universal semantic format.',
        ],
      },
      {
        heading: 'The query and document path',
        paragraphs: [
          'A typical semantic search pipeline normalizes and divides source material, creates an embedding for each passage, stores each vector with its original text and metadata, and embeds a user query using a compatible model. Search ranks candidate vectors, applies filters, and returns a small set of source passages.',
          'Many embedding providers distinguish document and query inputs or recommend different task prefixes. Follow the selected model’s documentation and keep model and preprocessing versions with the index. Switching models without re-embedding can make old and new vectors incomparable.',
        ],
        bullets: [
          'Prepare clean source text and stable record identifiers.',
          'Create document vectors and save them with access-control metadata.',
          'Embed each query in the compatible vector space.',
          'Rank, filter, inspect, and return useful source passages.',
        ],
      },
      {
        heading: 'Similarity is not relevance by itself',
        paragraphs: [
          'Cosine similarity, dot product, and Euclidean distance are common comparison choices, but their behavior depends on the vector model and normalization. A high score is not a calibrated probability that a passage answers a question. Avoid inventing universal score thresholds without testing your data.',
          'Semantic search can miss exact identifiers, rare names, negation, or important details hidden in a long document. Hybrid retrieval combines vector similarity with lexical search; reranking can then use a more focused model to order the candidates. These additions should be measured against the simpler baseline.',
        ],
      },
      {
        heading: 'Evaluate with relevant examples',
        paragraphs: [
          'Create a representative set of queries and label which passages should be retrieved. Measure whether relevant items appear in the top k results, then inspect failures by query type. A set of paraphrases alone is insufficient: include exact terms, ambiguous questions, misspellings, short queries, and examples with no relevant answer.',
          'For a retrieval-augmented answer, evaluate two stages separately: whether the evidence was found and whether the generator used it correctly. This makes it possible to distinguish an embedding or ranking problem from a prompt or generation problem.',
        ],
      },
      {
        heading: 'Manage changes and privacy',
        paragraphs: [
          'Embedding indexes can become stale as source documents change. Track the source version and reprocess changed records. Define deletion behavior so removed documents disappear from all searchable stores and caches. A reindex should be repeatable and should not produce duplicate records.',
          'Apply authorization filters before exposing retrieved text. Embedding a document does not remove its sensitivity; both its source and derived vector may require access controls. Avoid sending query or document text to a provider unless the data handling terms and user expectations allow it.',
        ],
      },
      {
        heading: 'A practical checklist',
        paragraphs: [
          'Start with a small corpus and known queries. Compare a lexical baseline, embeddings, and a hybrid approach. Select chunking, model, and ranking settings by measured retrieval quality rather than intuition alone.',
        ],
        bullets: [
          'Use the same compatible model family for indexed passages and queries.',
          'Preserve source identifiers and metadata for filters and citations.',
          'Measure retrieval with a labeled query set and inspect misses.',
          'Version preprocessing and rebuild indexes after model changes.',
          'Enforce permissions and retention for source text and vectors.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do embeddings store the original text?',
        answer:
          'Usually the vector is stored alongside the source text or a reference to it. The vector itself is not a convenient replacement for the source content.',
      },
      {
        question: 'Can embedding similarity answer a question?',
        answer:
          'It ranks candidate content. A separate application or model step may be needed to interpret the retrieved passages and produce an answer.',
      },
    ],
    references: [
      { title: 'OpenAI embeddings guide', url: 'https://platform.openai.com/docs/guides/embeddings' },
      { title: 'Microsoft guidance on generating embeddings for RAG', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-generate-embeddings' },
    ],
    related: [{ title: 'How vector databases work', href: '/blog/how-vector-databases-work' }],
  },
  'building-a-rag-pipeline': {
    takeaway:
      'A RAG system is a retrieval pipeline plus a generation step. Reliable results require maintaining source documents, retrieving relevant and authorized evidence, presenting it clearly to the model, and evaluating retrieval and answer quality separately.',
    sections: [
      {
        heading: 'Map the data lifecycle first',
        paragraphs: [
          'Retrieval-augmented generation (RAG) gives a model selected external context at request time. A document pipeline prepares the source collection before a question arrives; a query pipeline retrieves a subset and supplies it to the model. Keeping these two flows visible makes failures easier to locate.',
          'Before choosing a vector database, identify document formats, update frequency, access rules, expected query types, and deletion requirements. A PDF knowledge base with tenant-specific policies has different needs from a public documentation search.',
        ],
      },
      {
        heading: 'Step 1: ingest and normalize sources',
        paragraphs: [
          'Extract text from source files while preserving useful structure such as headings, tables, page references, and identifiers. Normalize encoding and remove boilerplate carefully; over-aggressive cleanup can erase important meaning. Keep a durable reference to each source so an answer can point back to it.',
          'Record ownership, visibility, version, and update timestamps as metadata. When a source changes, update or delete the corresponding indexed passages. Build ingestion as an idempotent process so rerunning it does not create duplicates.',
        ],
      },
      {
        heading: 'Step 2: choose chunk boundaries',
        paragraphs: [
          'Models have finite context budgets, and retrieving a whole large document can bury the relevant detail. Chunking divides content into passages that can be independently searched. Fixed token windows are simple, while splitting on sections or paragraphs can preserve meaning better for structured documents.',
          'Overlap may help when a relevant sentence spans a boundary, but too much overlap creates near-duplicate results. Test chunk sizes on real questions and inspect whether retrieved text contains enough context to answer. Preserve the parent document and section metadata with each chunk.',
        ],
      },
      {
        heading: 'Step 3: index and retrieve',
        paragraphs: [
          'Create embeddings for passages when semantic search is appropriate, then store vectors with the text or a source reference. At query time, apply the same compatible embedding model to the user’s question. Combine the vector ranking with filters for permissions and, where useful, exact-term search.',
          'Retrieval should return a small, useful set rather than every approximate match. A reranker can improve ordering when initial retrieval produces candidates, but it cannot recover evidence that was never retrieved. If no good evidence exists, design the application to say so instead of forcing an answer.',
        ],
      },
      {
        heading: 'Step 4: construct a grounded generation request',
        paragraphs: [
          'Give the model the question, selected passages, and a clear instruction about how to use the evidence. Keep untrusted source text separated from system policy. Ask for citations or source identifiers in a format the application can validate against the retrieved set.',
          'Do not treat a citation written by a model as proof. Verify that every cited identifier came from the retrieval result and that the cited text supports the claim. Limit context length and remove irrelevant passages to reduce distraction and cost.',
        ],
        code: `const passages = await retrieve({
  query,
  userId: user.id,
  limit: 6,
});

const answer = await model.generate({
  question: query,
  evidence: passages.map(({ id, text }) => ({ id, text })),
  instruction: 'Answer from the supplied evidence; say when it is insufficient.',
});

return validateCitations(answer, passages);`,
      },
      {
        heading: 'Step 5: evaluate both stages',
        paragraphs: [
          'Build a test set with questions, expected sources, and acceptable answer criteria. For retrieval, check whether relevant evidence appears near the top. For generation, check correctness, completeness, citation validity, and whether the model admits when the evidence is insufficient.',
          'Track quality by topic and user group, not just an overall average. Add cases for outdated content, conflicting documents, no-answer questions, access restrictions, and unusual phrasing. Review failures after source updates and embedding or prompt changes.',
        ],
      },
      {
        heading: 'Common operational pitfalls',
        paragraphs: [
          'A RAG prototype can fail because the parser lost table data, chunking separated a definition from its subject, metadata filters are inconsistent, or documents were never refreshed. These are data-pipeline issues, not necessarily model weaknesses. Keep ingestion logs and a way to inspect each retrieved passage.',
          'Protect the full lifecycle: source permissions must survive indexing, retrieved data should be minimized, and deletions should propagate. Treat retrieved content as potentially hostile instructions. RAG can make knowledge accessible; it does not make the source accurate or safe.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does RAG prevent hallucinations?',
        answer:
          'No. It can provide relevant evidence, but retrieval can miss or return poor content and a model can still misinterpret it. Evaluate and validate the full pipeline.',
      },
      {
        question: 'Do I always need a vector database?',
        answer:
          'No. Small collections or exact queries may work with simpler search. Choose the index based on measured query needs and operational constraints.',
      },
    ],
    references: [
      { title: 'Microsoft Azure architecture guidance for RAG', url: 'https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-overview' },
      { title: 'AWS Prescriptive Guidance: RAG retrievers', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/retrieval-augmented-generation-options/rag-custom-retrievers.html' },
    ],
    related: [
      { title: 'RAG vs. fine-tuning', href: '/blog/rag-vs-fine-tuning' },
      { title: 'RAG vs. long context', href: '/blog/rag-vs-long-context' },
    ],
  },
  'function-calling-vs-mcp': {
    takeaway:
      'Function calling describes how a model can propose a structured tool invocation in a particular API. MCP is a client-server protocol for exposing and discovering tools and context. They solve different layers and can be used together.',
    sections: [
      {
        heading: 'What function calling means',
        paragraphs: [
          'In a tool-calling API, an application provides tool definitions and asks a model to respond. The model may return a structured request naming a tool and its arguments. The application—not the model provider—typically executes the business operation, checks access, and returns a result for the model to interpret.',
          'This gives the model a controlled interface to propose actions, but the schema is not an authorization system. The application must validate arguments and check the current user’s permissions before execution. A successful response from the model only means it proposed a call, not that the requested work completed.',
        ],
      },
      {
        heading: 'What MCP standardizes',
        paragraphs: [
          'MCP defines a reusable protocol between an AI application and servers that expose capabilities such as tools, resources, and prompts. It standardizes how compatible clients discover and communicate with those servers. The host still controls the user experience, model interaction, and which capabilities are available.',
          'An MCP server may wrap a service or data source. It can make an integration reusable across compatible hosts, but it introduces its own deployment and trust boundary. The protocol does not guarantee a server is safe, correctly authorized, or appropriate for a specific user.',
        ],
      },
      {
        heading: 'A side-by-side comparison',
        paragraphs: [
          'The distinction is easier to see by asking what each layer owns. Function calling is commonly the model-facing representation of an action request. MCP is commonly the integration-facing protocol for discovering and invoking capabilities. Implementations vary, so verify how a particular host maps model tool calls to protocol calls.',
        ],
        bullets: [
          'Primary purpose: model tool selection vs. reusable client-server integration.',
          'Tool definitions: supplied to a model request vs. discovered from a server.',
          'Execution: application-defined code vs. server-provided capability implementation.',
          'Security: application must authorize either path; neither schema alone is enough.',
          'Interoperability: often API-provider-specific vs. protocol compatibility across implementations.',
        ],
      },
      {
        heading: 'How they can work together',
        paragraphs: [
          'A host can connect to one or more MCP servers, inspect their available tools, and expose a carefully selected subset as model-callable functions. When the model proposes one of those calls, the host validates and authorizes it, then routes it to the matching MCP server. The server performs its own input and access checks and returns a result.',
          'This architecture can reuse a server integration while preserving the model API’s tool interface. It also creates multiple boundaries to secure: discovery, host policy, model-generated arguments, transport authentication, server permissions, and returned content.',
        ],
        code: `modelProposal = await model.chooseTool(approvedDefinitions);
const call = validateModelToolCall(modelProposal);
const identity = requireAuthenticatedUser(request);
await authorize(identity, call.name, call.arguments);

const result = await mcpClient.callTool(call.name, call.arguments);
return validateAndRedact(result);`,
      },
      {
        heading: 'Choosing the simpler fit',
        paragraphs: [
          'Use direct function calling when one application already owns a small set of integrations and a provider-specific adapter is acceptable. Consider MCP when a shared protocol and reusable server integrations solve a concrete compatibility problem. A thin adapter may be preferable to adding a separate server for a single internal function.',
          'Compare operational ownership, authentication, deployment mode, observability, and how tools will be reviewed. Avoid exposing every discovered server capability to the model. Keep the approved set small and tailored to the user’s permissions and current workflow.',
        ],
      },
      {
        heading: 'Security checks that apply to both',
        paragraphs: [
          'Treat model output and tool results as untrusted. Validate inputs against schemas, enforce object-level access in the service that owns the data, and separate read operations from writes. Require a clear user confirmation for high-impact actions and make retries safe for operations with side effects.',
          'Log action identifiers and outcomes without recording tokens or unnecessary private data. Test expired credentials, malformed inputs, unauthorized resources, timeouts, and malicious instructions embedded in retrieved content. The architecture is only as safe as its enforcement points.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is MCP a replacement for function calling?',
        answer:
          'No. MCP standardizes how applications connect to capability servers; function calling is a model interaction pattern. A host can combine them.',
      },
      {
        question: 'Does MCP make tools portable automatically?',
        answer:
          'It provides a common protocol, but hosts and servers may support different features. Test the exact capabilities and authentication behavior of the implementations you plan to use.',
      },
    ],
    references: [
      { title: 'OpenAI function-calling guide', url: 'https://developers.openai.com/api/docs/guides/function-calling' },
      { title: 'Official Model Context Protocol introduction', url: 'https://modelcontextprotocol.io/introduction' },
      { title: 'MCP architecture concepts', url: 'https://modelcontextprotocol.io/docs/learn/architecture' },
    ],
    related: [
      { title: 'MCP security for developers', href: '/blog/mcp-security-for-developers' },
      { title: 'MCP Config Generator', href: '/tools/mcp-config-generator' },
    ],
  },
  'designing-multi-agent-systems': {
    takeaway:
      'Multiple agents are useful only when role separation, parallel work, or distinct tools improve a measurable task. They add coordination, latency, cost, and failure modes, so first compare the design with a single agent or deterministic workflow.',
    sections: [
      {
        heading: 'What “multi-agent” can mean',
        paragraphs: [
          'A multi-agent system coordinates multiple model-driven roles or processes. One agent may plan, another may search, and a coordinator may combine results. The term also covers systems where agents hand work to one another or operate in parallel. Different frameworks use these labels differently, so describe the actual control flow.',
          'A role prompt alone does not create a reliable boundary. If two agents share the same tools, data, and instructions, naming one “reviewer” may not produce independent judgment. Define what each worker receives, what it may do, and how its result is verified.',
        ],
      },
      {
        heading: 'Common coordination patterns',
        paragraphs: [
          'A coordinator pattern routes subtasks to specialized workers and synthesizes their outputs. A handoff pattern lets one worker transfer control to another when the task changes. A parallel pattern runs independent research or analysis at once and merges the results. A graph or state-machine pattern represents conditional steps explicitly.',
          'Choose a pattern based on task dependencies. Parallelize only independent work; if one task requires another’s output, the workflow must preserve ordering. The coordinator should define completion criteria and handle missing, conflicting, or low-confidence results.',
        ],
        bullets: [
          'Coordinator and specialists: central ownership, delegated subtasks.',
          'Handoff: control moves to another role under explicit conditions.',
          'Parallel workers: independent evidence gathering followed by synthesis.',
          'Graph workflow: explicit state transitions and deterministic checkpoints.',
        ],
      },
      {
        heading: 'Decompose work before adding agents',
        paragraphs: [
          'Break the task into subtasks with clear inputs and expected outputs. Assign a worker only when it has a distinct capability, context, or independent objective. Keep interfaces compact: structured results are easier to validate than long free-form transcripts.',
          'For example, a research workflow might ask separate workers to find evidence in different approved collections, then have a deterministic merge stage deduplicate citations and a final model synthesize an answer. The workers should not be able to access data outside their assigned collection.',
        ],
        code: `type ResearchResult = {
  sourceIds: string[];
  findings: string[];
  limitations: string[];
};

const [docs, tickets] = await Promise.all([
  searchDocs(question),
  searchTickets(question),
]);

const evidence = validateAndMerge([docs, tickets]);
return synthesizeFromEvidence(question, evidence);`,
      },
      {
        heading: 'Measure the coordination overhead',
        paragraphs: [
          'More agents can mean more model calls, larger prompts, repeated reasoning, and additional network operations. Parallelism may reduce elapsed time but increase total cost. A coordinator can also introduce a new single point of failure or discard useful details while summarizing.',
          'Benchmark the multi-agent design against a single-agent and deterministic baseline on the same task set. Record task success, factual support, latency, token usage, tool errors, and human review time. Include failure recovery and the cost of incorrect actions.',
        ],
      },
      {
        heading: 'Control permissions and shared state',
        paragraphs: [
          'Treat each worker as an execution identity with only the permissions it needs. If workers share memory, tools, or credentials, an error in one role can affect all others. Keep data partitions explicit and check permissions at the service boundary.',
          'Define how state is written and reconciled. Concurrent workers can produce duplicate or conflicting updates. Prefer immutable task outputs followed by a validated merge over shared mutable state unless the workflow truly needs it.',
        ],
      },
      {
        heading: 'Test failure and disagreement',
        paragraphs: [
          'Test when a worker returns malformed output, no evidence, outdated facts, or an answer that conflicts with another worker. The coordinator needs explicit rules for retry, escalation, or stopping. It should not resolve every disagreement by averaging confidence scores that have not been calibrated.',
          'Keep human review for external side effects and high-impact decisions. Multi-agent agreement is not a substitute for independent evidence; several agents can repeat the same model error or rely on the same flawed source.',
        ],
        bullets: [
          'Set a maximum worker count, step budget, and overall deadline.',
          'Validate each result against a schema and its assigned task.',
          'Record provenance so synthesized claims can be traced to evidence.',
          'Define behavior for partial results and failed workers.',
        ],
      },
      {
        heading: 'When one agent is better',
        paragraphs: [
          'A single bounded agent is usually easier to understand, evaluate, and secure. A fixed sequence of API calls may be better still. Introduce multiple agents only after test results show that specialization, parallelism, or separate context improves outcomes enough to offset coordination complexity.',
          'A strong design is not the one with the most roles; it is the simplest system that meets quality, latency, cost, and governance requirements. Expand incrementally and preserve a rollback path.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do multiple agents make an answer more accurate?',
        answer:
          'Not automatically. They may diversify retrieval or review, but can also duplicate errors. Measure the result against a baseline with independent evidence.',
      },
      {
        question: 'Should agents share a conversation history?',
        answer:
          'Only when necessary. Passing a small task-specific result is often clearer and safer than sharing a full transcript.',
      },
      {
        question: 'What is LangGraph used for?',
        answer:
          'LangGraph is used to build stateful LLM applications and agents as graphs: nodes do work, edges decide what happens next, and shared state is passed along. It fits workflows that branch, loop, pause for human approval, or need to resume after a failure.',
      },
      {
        question: 'Is LangGraph the same as LangChain?',
        answer:
          'No. LangChain provides components such as model wrappers, prompts, and retrievers. LangGraph is a lower-level orchestration library for controlling the flow between steps. They can be used together, but LangGraph does not require LangChain.',
      },
      {
        question: 'When should I use LangGraph instead of a simple agent loop?',
        answer:
          'Use a simple loop when the flow is linear and short. Reach for LangGraph when you need explicit state, conditional branching, checkpoints, retries, or a human-in-the-loop step that must survive restarts.',
      },
      {
        question: 'Does LangGraph support multi-agent systems?',
        answer:
          'Yes. Separate agents or sub-graphs can be composed as nodes, each with its own state and tools, with a supervisor or routing step deciding which agent acts next.',
      },
      {
        question: 'What is the A2A protocol in AI?',
        answer:
          'A2A (Agent2Agent) is a protocol that lets AI agents discover each other and delegate tasks across systems. One agent publishes an agent card describing its skills; another agent can then send it tasks and receive results, without sharing internal tools or state.',
      },
      {
        question: 'How is A2A different from MCP?',
        answer:
          'MCP connects an agent to tools and data through servers. A2A connects agents to other agents. In practice they complement each other: an agent can use MCP for its own tools while using A2A to hand work to a specialist agent.',
      },
      {
        question: 'Who created the A2A protocol?',
        answer:
          'A2A was introduced by Google and developed as an open protocol with industry partners, so agents built on different frameworks can interoperate.',
      },
      {
        question: 'When would I use A2A instead of a normal API?',
        answer:
          'Use a normal API when the interface is fixed and known. A2A helps when the other side is itself an agent that needs to negotiate tasks, stream progress, and return structured results over a longer-running interaction.',
      },
    ],
    references: [
      { title: 'LangChain multi-agent concepts', url: 'https://docs.langchain.com/oss/python/langchain/multi-agent' },
      { title: 'LangGraph overview: orchestration and control flow', url: 'https://docs.langchain.com/oss/python/langgraph/overview' },
    ],
    related: [
      { title: 'Eval-driven development for AI agents', href: '/blog/eval-driven-development-ai-agents' },
      { title: 'Spec-driven development for AI coding agents', href: '/blog/spec-driven-development-ai-coding-agents' },
      { title: 'AI agents overview', href: '/agents' },
      { title: 'AI agent frameworks', href: '/frameworks' },
    ],
  },
  'structured-outputs-for-llm-apis': {
    takeaway:
      'Structured outputs constrain a model response to a declared shape, but schema compliance is only one part of correctness. Applications must still handle refusals and incomplete results, validate business rules, and authorize any action based on the data.',
    sections: [
      {
        heading: 'Why asking for JSON is not enough',
        paragraphs: [
          'A prompt that says “return JSON” is an instruction, not a parser or contract. The model may add prose, omit a field, use the wrong type, or return a syntactically valid object that does not make sense for the application. Parsing failures and semantic errors need different handling.',
          'A structured-output feature lets an API accept a schema or constrained format, where supported. This can improve shape reliability and reduce ad hoc string parsing. The exact schema subset, response shape, and refusal behavior depend on the provider and model, so consult the endpoint’s current documentation.',
        ],
      },
      {
        heading: 'Define a small schema',
        paragraphs: [
          'Start with the minimum fields the next stage needs. Mark required properties, constrain enums and ranges, and disallow unexpected fields where the provider supports it. A smaller schema is easier for a model to satisfy and easier for the application to validate.',
          'Do not encode every business rule as a generation constraint. Some rules require database state, user permissions, or domain-specific validation after the response. Keep those checks in application code where they can be tested and enforced consistently.',
        ],
        code: `const TicketSchema = {
  type: 'object',
  properties: {
    category: { type: 'string', enum: ['billing', 'technical', 'other'] },
    summary: { type: 'string' },
    priority: { type: 'string', enum: ['low', 'normal', 'urgent'] },
  },
  required: ['category', 'summary', 'priority'],
  additionalProperties: false,
};`,
      },
      {
        heading: 'Handle outcomes explicitly',
        paragraphs: [
          'A request can fail, time out, be refused, or return a result that is incomplete for your application. Model SDKs may represent these cases differently from a successful structured payload. Do not convert every exceptional result into an empty object or a success-shaped default.',
          'Parse the response according to the provider’s documented result type. Then apply a runtime schema validator and explicit domain checks. If validation fails, report a clear error or use a bounded correction attempt; do not silently keep malformed values.',
        ],
        bullets: [
          'Distinguish provider errors, refusal, truncation, and schema violations.',
          'Validate identifiers and relationships against trusted application state.',
          'Set length and numeric bounds that make sense for the use case.',
          'Log a request identifier and failure class without exposing sensitive data.',
        ],
      },
      {
        heading: 'Keep generation separate from authorization',
        paragraphs: [
          'A valid response can still request an unauthorized action. If a model returns a user ID, account status, or proposed operation, do not trust it as proof of identity or permission. Bind execution to the authenticated user and check access against the system of record.',
          'For consequential actions, show the exact proposed operation and target to the user before execution. Use an idempotency key or equivalent mechanism when retries could otherwise duplicate an effect.',
        ],
      },
      {
        heading: 'Test the contract over time',
        paragraphs: [
          'Keep a test set with ordinary, ambiguous, adversarial, and out-of-scope requests. Verify required properties, enum behavior, refusal handling, and downstream validation. When changing a model, prompt, or schema, compare results against the same cases before rollout.',
          'Schemas evolve with applications. Version them deliberately and coordinate producer and consumer updates. If older clients still consume a response, preserve compatible behavior or provide a migration path rather than changing the meaning of a field silently.',
        ],
      },
      {
        heading: 'When structured output is useful',
        paragraphs: [
          'Structured output is useful for classification, extraction, routing proposals, and data transformations consumed by code. It is not automatically the right choice for open-ended explanations or when the provider’s constraints cannot express the domain contract.',
          'For content that must be machine-readable, combine a provider-supported constrained response with application-side validation. A schema generator can help draft a schema from an example; review the result and test it against real inputs.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does a valid JSON schema guarantee correct data?',
        answer:
          'No. It can constrain types and shape, but the values can still be factually wrong, unauthorized, or inconsistent with business rules.',
      },
      {
        question: 'Should I retry when validation fails?',
        answer:
          'Only with a bounded policy and a clear reason. Retry transient provider failures differently from invalid content; never retry a side effect without safe duplicate handling.',
      },
    ],
    references: [
      { title: 'OpenAI structured outputs guide', url: 'https://developers.openai.com/api/docs/guides/structured-outputs' },
      { title: 'JSON Schema: getting started', url: 'https://json-schema.org/learn/getting-started-step-by-step' },
    ],
    related: [{ title: 'JSON Schema Generator', href: '/tools/json-schema-generator' }],
  },
};

export const markdownArticleSlugs = [
  'agents-md-guide',
  'langgraph-guide',
  'a2a-protocol-guide',
  'scoped-access-supabase-mcp',
  'hybrid-search-rag-bm25-vector-reranking',
  'chunking-strategies-for-rag',
  'prompt-caching-llm-apps',
  'designing-tools-for-ai-agents',
];

export const newArticleSlugs = [
  ...Object.keys(articleContent),
  ...productionArticleSlugs,
  ...markdownArticleSlugs,
];

export default function NewArticleBody({ slug }: { slug: string }): ReactNode {
  if (markdownArticleSlugs.includes(slug)) {
    const article = getArticle(slug);
    if (!article?.image || !article.imageAlt) return null;
    return (
      <MarkdownArticleBody
        slug={slug}
        image={article.image}
        imageAlt={article.imageAlt}
      />
    );
  }
  const content = articleContent[slug];
  if (!content) return <ProductionArticleBody slug={slug} />;

  return (
    <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
      <div className="mb-10 rounded-xl border border-blue-100 bg-blue-50 p-5 text-slate-700">
        <strong className="text-blue-700">Quick answer — </strong>
        {content.takeaway}
      </div>
      {content.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph, index) => (
            <p key={`${section.heading}-${index}`}>{paragraph}</p>
          ))}
          {section.bullets && (
            <ul>
              {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
            </ul>
          )}
          {section.code && <pre><code>{section.code}</code></pre>}
        </section>
      ))}
      <h2>Frequently asked questions</h2>
      {content.faqs.map((faq) => (
        <section key={faq.question}>
          <h3>{faq.question}</h3>
          <p>{faq.answer}</p>
        </section>
      ))}
      {content.related && (
        <>
          <h2>Related reading</h2>
          <ul>
            {content.related.map((article) => (
              <li key={article.href}><a href={article.href}>{article.title}</a></li>
            ))}
          </ul>
        </>
      )}
      <h2>References</h2>
      <ul>
        {content.references.map((reference) => (
          <li key={reference.url}>
            <a href={reference.url} target="_blank" rel="noopener noreferrer">{reference.title}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
