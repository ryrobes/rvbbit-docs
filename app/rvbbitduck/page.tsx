import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Calculator,
  Check,
  Cpu,
  GitFork,
  Plug,
  Receipt,
  ScanEye,
  Scale,
  Sigma,
  Telescope
} from "lucide-react";
import { RabbitMark } from "@/components/RabbitMark";
import { SqlCode } from "@/components/SqlCode";
import { Inline } from "@/components/duck/Inline";
import { CodeTabs, CopyButton, DuckShell, RefTabs } from "@/components/duck/DuckClient";
import { compareRows, referenceCats, settingRows } from "./data";
import "./duck.css";

const GH = "https://github.com/ryrobes/rvbbitduck";
const DOC_FUNCTIONS = `${GH}/blob/main/docs/FUNCTIONS.md`;
const DOC_SYNTAX = `${GH}/blob/main/docs/SYNTAX.md`;
const COMMUNITY_PAGE = "https://duckdb.org/community_extensions/extensions/rvbbit";

export const metadata: Metadata = {
  title: "rvbbitduck: semantic SQL for DuckDB",
  description:
    "rvbbitduck brings rvbbit semantic SQL to DuckDB 2.0+: decisions, lazy decision trees, embeddings, semantic aggregates, a cost ledger, ESTIMATE before you spend, local providers and MCP, with one OpenRouter key and no gateway.",
  alternates: { canonical: "/rvbbitduck/" },
  openGraph: {
    title: "rvbbitduck: semantic SQL for DuckDB",
    description:
      "Decisions, lazy decision trees, embeddings and MCP as ordinary DuckDB SQL. ESTIMATE prices a query before it runs. One extension, one OpenRouter key.",
    url: "https://rvbbit.ai/rvbbitduck/",
    type: "website"
  }
};

/* ------------------------------------------------------------------ */
/* SQL snippets. Every one is copied from the rvbbitduck README / docs. */
/* ------------------------------------------------------------------ */

const sqlDecide = `LOAD rvbbit;

CREATE SECRET rvbbit (TYPE openrouter, KEY 'sk-or-...');
-- or export OPENROUTER_API_KEY=sk-or-...

SELECT id
FROM tickets
WHERE rvbbit.truth(body, 'The customer explicitly asks to cancel');

SELECT rvbbit.choose(body,
  ['billing', 'technical problem', 'cancellation', 'other'])
FROM tickets;`;

const sqlTree = `SELECT rvbbit.save_tree('churn', rvbbit.branch(
  'Does this customer show meaningful churn risk?',
  yes := rvbbit.branch(
    'Is an unresolved service problem the main concern?',
    yes := rvbbit.leaf('service intervention'),
    no := rvbbit.leaf('relationship review'),
    threshold := 0.7),
  no := rvbbit.leaf('routine follow-up')));

SELECT customer_id,
       (rvbbit.run_tree('churn', recent_messages)).label
FROM customer_contexts;`;

const sqlGrammar = `SET active_grammar_extensions = ['rvbbit'];

SELECT * FROM tickets
WHERE body MEANS 'customer wants to cancel' ABOVE 0.8;

CREATE DECISION TREE churn AS
  BRANCH 'Does this customer show meaningful churn risk?'
    YES 'retention'
    NO 'routine follow-up';

SELECT (DECIDE churn FOR recent_messages).label
FROM customer_contexts;`;

const sqlNearest = `SELECT d.text
FROM (
  SELECT rvbbit.embed('cancel my subscription')::FLOAT[1024]
    AS embedding
) q
JOIN docs d
NEAREST 1 BY SIMILARITY
  array_cosine_similarity(q.embedding, d.embedding);`;

const sqlSemanticCase = `SELECT rvbbit.semantic_case(
  body,
  ['The customer explicitly asks to cancel', 'The request is about billing'],
  ['retention', 'finance'],
  [0.8, 0.5],
  'triage')
FROM tickets;`;

const sqlSemanticCaseGrammar = `SELECT SEMANTIC CASE ON body
         WHEN 'The customer explicitly asks to cancel' ABOVE 0.8 THEN 'retention'
         WHEN 'The request is about billing' THEN 'finance'
         ELSE 'triage'
       END
FROM tickets;`;

const sqlNearestLabel = `SELECT rvbbit.nearest_label(
  body, ['cancel the subscription', 'thanks for the help'], ['billing', 'praise'], 'other')
FROM tickets;`;

const sqlEmbedIndex = `SELECT rvbbit.embed_index('tickets', 'body');`;

const sqlAgg = `SELECT region, rvbbit.classify_collection(body, 'billing,shipping,other')
FROM tickets
GROUP BY region;`;

const sqlLedger = `SELECT rvbbit.truth('please cancel the appointment', 'the customer wants to cancel');
SELECT rvbbit.truth('please cancel the appointment', 'the customer wants to cancel');
SELECT http_requests, cache_hits, cost FROM rvbbit.spend();`;

const sqlVision = `SELECT (rvbbit.locate('[' || rvbbit.image_part(photo) || ']', 'the visible damage')).top
FROM listings;`;

const sqlRank = `SELECT rvbbit.truth_rank(
    'this is a billing problem',
    'which queue should take it',
    ['billing', 'shipping', 'other']);`;

const sqlProvider = `CREATE SECRET gpu (
    TYPE rvbbit_provider,
    BASE_URL 'http://3090:8000',
    API 'openai',
    KEY 'optional',
    MAX_CONCURRENCY 2
);
SET rvbbit_chat_model = 'gpu:llama';
SET rvbbit_embed_model = 'gpu:bge-m3';
SELECT rvbbit.embed('cancel the order');`;

const sqlMcpAttach = `CREATE SECRET gh (TYPE rvbbit_mcp, TRANSPORT 'http', URL 'https://mcp.example/mcp', TOKEN '...');
SELECT rvbbit.mcp_attach('gh', 'gh');
SELECT rvbbit.mcp_text('gh', 'search', '{"q":"cancel"}');`;

const sqlMcpWrap = `SELECT * FROM rvbbit.mcp_wrap('gh');
SELECT * FROM mcp_gh.list_directory('.');
SELECT * FROM mcp_gh.create_issue('cancel');`;

const sqlMcpGrammar = `SET active_grammar_extensions = ['rvbbit'];
SELECT * FROM MCP gh.list_directory(path := '.');
SELECT * FROM MCP mcp_gh.list_directory(path := '.');
CALL MCP gh.create_issue(title := 'cancel') WITH IDEMPOTENCY 'idem-1';`;

const sqlEstimate = `SET active_grammar_extensions = ['rvbbit'];

ESTIMATE
  SELECT rvbbit.truth(body, 'the customer wants to cancel')
  FROM tickets
  LIMIT 100;

EXPLAIN RVBBIT
  SELECT rvbbit.truth(body, 'the customer wants to cancel')
  FROM tickets
  LIMIT 100;`;

const sqlExplainCost = `SELECT function, model, est_rows, cache_hit_rate, est_calls,
       est_cost_usd, est_latency_ms, confidence, notes
FROM rvbbit.explain_cost($$
  SELECT rvbbit.truth(body, 'cancel')
  FROM tickets
  LIMIT 4 OFFSET 1
$$);`;

const cloneCmd =
  "git clone --recurse-submodules https://github.com/ryrobes/rvbbitduck.git";
const buildCmds = `git clone --recurse-submodules https://github.com/ryrobes/rvbbitduck.git
cd rvbbitduck
sudo apt-get install -y ninja-build build-essential python3 libcurl4-openssl-dev pkg-config   # once
GEN=ninja make release`;

const sqlCommunity = `INSTALL rvbbit FROM community;
LOAD rvbbit;
SELECT rvbbit.version();`;

const sqlLoadPath = `LOAD 'build/release/extension/rvbbit/rvbbit.duckdb_extension';`;

/* ------------------------------------------------------------------ */

const features = [
  {
    icon: Scale,
    title: "Decisions as expressions",
    body: "truth, truth_score, choose and decide are ordinary SQL expressions. Use them in WHERE, JOIN and GROUP BY. A vector of up to 2048 rows is already a batch.",
    chips: ["truth", "choose", "decide"]
  },
  {
    icon: GitFork,
    title: "Lazy decision trees",
    body: "A tree is validated before any call, and only the path taken is judged. Every run returns a status, a label and the path it walked.",
    chips: ["branch", "save_tree", "run_tree"]
  },
  {
    icon: Boxes,
    title: "A catalog of text operators",
    body: "Seeded from Calliope 1.2.3: means, about, summarize, classify, extract, sentiment, redact, headline and more. Define your own with create_operator.",
    chips: ["summarize", "classify", "extract"]
  },
  {
    icon: Telescope,
    title: "Embeddings and NEAREST",
    body: "embed returns a FLOAT[] that works with DuckDB NEAREST and array_cosine_similarity. When vss is loaded, embed_index builds a cosine HNSW index.",
    chips: ["embed", "nearest_label", "knn_text"]
  },
  {
    icon: Sigma,
    title: "Semantic aggregates",
    body: "classify_collection, summarize_collection, consensus and collection_themes are real GROUP BY aggregates, not per-row calls in disguise.",
    chips: ["GROUP BY", "consensus", "themes"]
  },
  {
    icon: ScanEye,
    title: "Vision and ranking",
    body: "image_part packs PNG or JPEG bytes. locate returns top, bottom, left, right and confidence. truth_rank picks the best level from a list you supply.",
    chips: ["locate", "image_part", "truth_rank"]
  },
  {
    icon: Receipt,
    title: "A ledger for every call",
    body: "Each OpenRouter call and each cache hit becomes a row: model, tokens, cost, latency, status. The total in spend() is the exact sum. ESTIMATE uses that history to price a query before anything is sent. Your key is never stored.",
    chips: ["ESTIMATE", "ledger()", "spend()"]
  },
  {
    icon: Cpu,
    title: "Local and alternate providers",
    body: "Point chat and embeddings at a vLLM or llama.cpp server with an rvbbit_provider secret, or name a raw http://host:port/model address. OpenRouter stays the default.",
    chips: ["vLLM", "llama.cpp", "gpu:model"]
  },
  {
    icon: Plug,
    title: "MCP, from SQL",
    body: "Attach any MCP server over HTTP, SSE, or stdio. Call tools, read rows, wrap them as macros, or use FROM MCP. HTTP and SSE run on Linux, macOS, and Windows. Local stdio servers are Linux and macOS. Mutations are guarded and never cached.",
    chips: ["mcp_call", "mcp_rows", "mcp_wrap"]
  }
];

const faq: [string, ReactNode][] = [
  [
    "Do I need Clover, Hutch or any gateway?",
    "No. The extension makes its own OpenRouter calls through libcurl. By default it posts to https://openrouter.ai. You would only point rvbbit_base_url at Hutch or another gateway if that gateway serves /api/alpha/decisions, /api/v1/chat/completions and /api/v1/embeddings."
  ],
  [
    "Which key does it need?",
    "An OpenRouter key. Create a secret with CREATE SECRET (TYPE openrouter, KEY '...') or set OPENROUTER_API_KEY. If both exist, the secret is used first: the environment variable is the fallback when no secret is present."
  ],
  [
    "Do I need httpfs?",
    "No. HTTP is the extension's own bundled libcurl client, which shares a connection cache and asks for HTTP/2. LOAD rvbbit works without httpfs."
  ],
  [
    "Can I try it without spending anything?",
    "SET rvbbit_transport = 'mock' answers locally without OPENROUTER_API_KEY. The extension's test suite runs on that transport and never leaves the process. A live call needs a key."
  ],
  [
    "Is the grammar on by default?",
    "No. Everything works as plain functions. MEANS, ABOUT, SEMANTIC CASE, CREATE DECISION TREE, DECIDE, FROM MCP, CALL MCP, ESTIMATE and EXPLAIN RVBBIT are opt-in sugar: SET active_grammar_extensions = ['rvbbit']. They desugar to the same functions. Plain EXPLAIN is still DuckDB's explain."
  ],
  [
    "How do I keep an eye on cost?",
    "ESTIMATE a query, or SELECT * FROM rvbbit.explain_cost($$...$$), to plan it without calling any model. The estimate uses your ledger and cache: rows, hit rate, calls, tokens, cost and latency, per function. After you run it, rvbbit.ledger() has one row per call and per cache hit, and rvbbit.spend() totals them. Cache hits cost 0. Cost is NULL when the ledger has no priced call for that model. Calls to other providers cost 0 unless the response reports usage.cost."
  ],
  [
    "What happens when a request fails?",
    "429 and 5xx responses retry with backoff and honor Retry-After up to 5 seconds. A connection failure raises, and so does a non-retryable 4xx such as 401 or 403. Neither comes back as NULL."
  ],
  [
    "Can MCP tools change things?",
    "Yes, mutations are first-class. They are never cached, they are refused inside an explicit transaction unless you set rvbbit_mcp_allow_in_txn, and rvbbit_mcp_max_mutations caps them per query. A tool counts as a read only when your settings or the server's readOnlyHint say so. No hint means a mutation."
  ],
  [
    "Does it run in the browser or on Windows?",
    "There is no WASM build yet: the native client is libcurl. A build from source supports OpenRouter HTTP, and MCP over HTTP and SSE, on Windows. Local stdio MCP servers are not supported on Windows yet: attach raises and says to use http or sse. Platforms are linux_amd64, linux_arm64, osx_amd64, osx_arm64 and windows_amd64. The first community package supports OpenRouter HTTP on Windows, but MCP on Windows still raises."
  ],
  [
    "Is it published as a community extension?",
    <>
      Yes. On DuckDB 2.0.1: <code>INSTALL rvbbit FROM community;</code>{" "}
      <code>LOAD rvbbit;</code> <code>SELECT rvbbit.version();</code> It is listed
      on the{" "}
      <a href={COMMUNITY_PAGE} target="_blank" rel="noreferrer">
        official DuckDB community extensions page
      </a>.
    </>
  ]
];

const edges = [
  "rowset and query operator shapes are listed in the catalog and raise when called. Dimension operators return VARCHAR[] rather than Postgres SETOF.",
  "Heterogeneous takes.nodes are stored but not executed. Homogeneous factor takes run, with vote, first_valid, evaluator and consensus.",
  "Without vss loaded, NEAREST stays a brute-force join. With it, embed_index creates the cosine HNSW index.",
  "A chat structured-output fallback is not implemented. A provider with API 'openai' has no decisions endpoint unless you add DECISIONS true.",
  "knn_text, topics, dedupe_groups and diff take VARCHAR[] and cap lists at 2000 texts. dedupe_groups is pairwise, so it is O(N²).",
  "Word operators such as MEANS are a dedicated expression alternative, not a new comparison precedence level. The function form stays the contract where the grammar cannot reach.",
  "A per-call model := on catalog operators and aggregates is planned. Today they follow the session setting.",
  "FROM MCP arguments are constants: a join on the result works, a lateral reference to another row's column does not.",
  "On Windows, local stdio MCP servers are not supported yet. Attach over HTTP or SSE instead."
];

const lookups = [
  ["Decisions", "typesafe/jev-1.13 via POST /api/alpha/decisions, contract clover-decisions-v1"],
  ["Embeddings", "mongodb/voyage-4, 1024 dimensions by default, batches of 64"],
  ["Chat operators", "set with rvbbit_chat_model or the secret's CHAT_MODEL, with reasoning off unless rvbbit_reasoning says otherwise"]
];

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.37.5 0 5.78 0 12.292c0 5.211 3.438 9.63 8.205 11.188.6.111.82-.254.82-.567 0-.28-.01-1.022-.015-2.005-3.338.711-4.042-1.582-4.042-1.582-.546-1.361-1.335-1.725-1.335-1.725-1.087-.731.084-.716.084-.716 1.205.082 1.838 1.215 1.838 1.215 1.07 1.803 2.809 1.282 3.495.981.108-.763.418-1.282.762-1.577-2.665-.295-5.466-1.309-5.466-5.827 0-1.287.465-2.339 1.235-3.164-.135-.297-.54-1.497.105-3.121 0 0 1.005-.316 3.3 1.209.957-.262 1.98-.392 3-.398 1.02.006 2.043.136 3 .398 2.28-1.525 3.285-1.209 3.285-1.209.645 1.624.24 2.824.12 3.121.765.825 1.23 1.877 1.23 3.164 0 4.53-2.805 5.527-5.475 5.817.42.354.81 1.077.81 2.182 0 1.578-.015 2.846-.015 3.229 0 .309.21.678.825.561C20.565 21.917 24 17.495 24 12.292 24 5.78 18.627.5 12 .5z" />
    </svg>
  );
}

function TreeDiagram() {
  return (
    <svg
      className="rd-tree"
      viewBox="0 0 600 340"
      role="img"
      aria-label="A decision tree walk. The root asks about churn risk, answers yes, then asks about an unresolved service problem and answers yes, landing on service intervention. The relationship review and routine follow-up leaves are never judged."
    >
      <defs>
        <linearGradient id="rdTreeGlow" x1="0" x2="1">
          <stop offset="0" stopColor="#a8f0d4" />
          <stop offset="1" stopColor="#b6cdfa" />
        </linearGradient>
      </defs>
      {/* edges */}
      <path className="rd-edge dim" d="M300 62 C300 100 130 96 130 140" />
      <path className="rd-edge hot" d="M300 62 C300 100 400 96 400 140" />
      <path className="rd-edge dim" d="M400 206 C400 244 300 240 300 278" />
      <path className="rd-edge hot" d="M400 206 C400 244 500 240 500 278" />
      <text className="rd-edge-label hot" x="372" y="104">yes</text>
      <text className="rd-edge-label" x="196" y="104">no</text>
      <text className="rd-edge-label hot" x="478" y="246">yes</text>
      <text className="rd-edge-label" x="324" y="246">no</text>
      {/* nodes */}
      <g className="rd-node hot">
        <rect x="170" y="14" width="260" height="48" rx="10" />
        <text x="300" y="43" textAnchor="middle">Meaningful churn risk?</text>
      </g>
      <g className="rd-node hot">
        <rect x="260" y="140" width="280" height="66" rx="10" />
        <text x="400" y="167" textAnchor="middle">Unresolved service problem</text>
        <text x="400" y="188" textAnchor="middle" className="sub">is the main concern? · threshold 0.7</text>
      </g>
      <g className="rd-leaf skipped">
        <rect x="30" y="140" width="200" height="48" rx="24" />
        <text x="130" y="169" textAnchor="middle">routine follow-up</text>
        <text x="130" y="208" textAnchor="middle" className="cap">never judged</text>
      </g>
      <g className="rd-leaf skipped">
        <rect x="190" y="278" width="220" height="48" rx="24" />
        <text x="300" y="307" textAnchor="middle">relationship review</text>
      </g>
      <g className="rd-leaf landed">
        <rect x="420" y="278" width="170" height="48" rx="24" />
        <text x="505" y="307" textAnchor="middle">service intervention</text>
      </g>
    </svg>
  );
}

export default function RvbbitDuckPage() {
  return (
    <DuckShell>
      {/* sub navigation */}
      <div className="rd-subnav" role="navigation" aria-label="rvbbitduck sections">
        <div className="rd-subnav-in">
          <a className="rd-subnav-brand" href="#top">
            rvbbit<b>duck</b>
          </a>
          <nav>
            <a href="#features" data-spy="features">Features</a>
            <a href="#examples" data-spy="examples">Examples</a>
            <a href="#estimate" data-spy="estimate">Estimate</a>
            <a href="#how" data-spy="how">How it works</a>
            <a href="#mcp" data-spy="mcp">MCP</a>
            <a href="#reference" data-spy="reference">Reference</a>
            <a href="#install" data-spy="install">Install</a>
            <a href="#faq" data-spy="faq">FAQ</a>
          </nav>
          <a className="rd-gh" href={GH} target="_blank" rel="noreferrer">
            <GithubIcon /> <span>GitHub</span>
          </a>
        </div>
      </div>

      {/* hero */}
      <header className="rd-hero" id="top">
        <div className="rd-hero-bg" aria-hidden="true">
          <div className="rd-grid" />
          <div className="rd-glow g1" />
          <div className="rd-glow g2" />
          <div className="rd-spot" />
          <RabbitMark className="rd-hero-mark" title="" variant="outline" />
        </div>
        <div className="rd-wrap rd-hero-in">
          <div className="rd-hero-copy">
            <p className="rd-status">
              <span className="rd-pulse" aria-hidden="true" />
              Available now · a DuckDB community extension
            </p>
            <h1>
              Semantic SQL,
              <br />
              <span className="rd-grad">native to DuckDB.</span>
            </h1>
            <p className="rd-lede">
              Decisions, lazy decision trees, embeddings and MCP as ordinary expressions in
              DuckDB 2.0+. Price a query before it runs. One extension. One OpenRouter key. No
              gateway.
            </p>
            <div className="rd-cta">
              <a className="rd-btn primary" href={GH} target="_blank" rel="noreferrer">
                <GithubIcon /> View on GitHub
              </a>
              <a className="rd-btn ghost" href="#install">
                Install it <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="rd-oneliner">
              <code>
                <span className="rd-prompt">$</span> {cloneCmd}
              </code>
              <CopyButton text={cloneCmd} />
            </div>
            <ul className="rd-facts">
              <li>DuckDB 2.0+</li>
              <li>C++ extension</li>
              <li>MIT</li>
              <li>Bundled libcurl, no httpfs</li>
            </ul>
          </div>
          <div className="rd-hero-demo">
            <CodeTabs
              label="rvbbitduck examples"
              tabs={[
                {
                  id: "decide",
                  label: "Decide",
                  file: "quickstart.sql",
                  node: <SqlCode ariaLabel="Quickstart: truth and choose">{sqlDecide}</SqlCode>
                },
                {
                  id: "tree",
                  label: "Trees",
                  file: "churn.sql",
                  node: <SqlCode ariaLabel="A named decision tree">{sqlTree}</SqlCode>
                },
                {
                  id: "grammar",
                  label: "Grammar",
                  file: "sugar.sql",
                  note: "Grammar is off by default. Turn it on per session.",
                  node: <SqlCode ariaLabel="Opt-in grammar">{sqlGrammar}</SqlCode>
                },
                {
                  id: "nearest",
                  label: "NEAREST",
                  file: "nearest.sql",
                  node: <SqlCode ariaLabel="Embeddings with NEAREST">{sqlNearest}</SqlCode>
                },
                {
                  id: "estimate",
                  label: "Estimate",
                  file: "estimate.sql",
                  note: "Plans the query. Nothing is sent to a model.",
                  node: <SqlCode ariaLabel="ESTIMATE a query">{sqlEstimate}</SqlCode>
                }
              ]}
            />
          </div>
        </div>
      </header>

      {/* at a glance */}
      <section className="rd-glance rd-reveal" aria-label="At a glance">
        <div className="rd-wrap rd-glance-in">
          <div><strong>1</strong><span>OpenRouter key</span></div>
          <div><strong>0</strong><span>gateways to run</span></div>
          <div><strong>2.0+</strong><span>DuckDB, 2.0.1 pinned</span></div>
          <div><strong>MIT</strong><span>licensed, Ryan Robitaille</span></div>
        </div>
      </section>

      {/* features */}
      <section className="rd-section" id="features">
        <div className="rd-wrap">
          <div className="rd-head rd-reveal">
            <p className="rd-eyebrow">What you get</p>
            <h2>The rvbbit decision core, rebuilt for DuckDB.</h2>
            <p>
              A port of the decision core and the main text operators from rvbbit 1.2.3,
              Ryan&apos;s Postgres extension. The Postgres parser could not host real words like{" "}
              <code>MEANS</code> or a <code>CREATE DECISION TREE</code> statement. DuckDB 2.0 can,
              and a vector of up to 2048 rows is already a batch.
            </p>
          </div>
          <div className="rd-cards">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <article className="rd-card rd-reveal" style={{ transitionDelay: `${(i % 3) * 70}ms` }} key={f.title}>
                  <span className="rd-icon"><Icon size={20} aria-hidden="true" /></span>
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                  <div className="rd-chips">
                    {f.chips.map((c) => (
                      <code key={c}>{c}</code>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* examples */}
      <section className="rd-section tint" id="examples">
        <div className="rd-wrap">
          <div className="rd-head rd-reveal">
            <p className="rd-eyebrow">In practice</p>
            <h2>Judgment that composes like SQL.</h2>
            <p>
              The function form is the source of truth. The grammar is sugar that desugars to the
              same functions, so nothing about the API changes when you turn it on.
            </p>
          </div>

          <div className="rd-split rd-reveal">
            <div className="rd-copy-col">
              <h3>Decisions you can put in a WHERE clause</h3>
              <p>
                <code>truth</code> is a boolean. <code>truth_score</code> is the number behind it.{" "}
                <code>choose</code> picks a label. Decisions are answered by Jev through OpenRouter&apos;s decisions endpoint.
              </p>
              <ul className="rd-checks">
                <li>Identical bodies in a vector are deduped and posted together.</li>
                <li>Questions about the same state share one request, up to 8, when fused.</li>
                <li>NULL inputs skip the call.</li>
              </ul>
            </div>
            <div className="rd-code-col">
              <div className="rd-codecard">
                <SqlCode ariaLabel="truth_score and choose">{`SELECT rvbbit.truth_score(body, 'The customer explicitly asks to cancel') AS score
FROM tickets;

SELECT rvbbit.choose(body, ['billing', 'technical problem', 'cancellation', 'other'])
FROM tickets;`}</SqlCode>
              </div>
              <div className="rd-codecard">
                <SqlCode ariaLabel="semantic_case function form">{sqlSemanticCase}</SqlCode>
              </div>
            </div>
          </div>

          <div className="rd-split flip rd-reveal">
            <div className="rd-copy-col">
              <h3>Trees that only judge the path taken</h3>
              <p>
                Constructors are pure. A tree is validated before any call, and an unreachable leaf is
                never judged. Prior judgments travel down the path as interpretations, not new evidence.
                The result is a struct with <code>label</code>, <code>status</code>, <code>path</code> and
                friends.
              </p>
              <div className="rd-chips big" aria-label="Tree statuses">
                {["complete", "unavailable", "budget_exhausted", "context_limit", "missing_input"].map((s) => (
                  <code key={s}>{s}</code>
                ))}
              </div>
              <p className="rd-small">
                Save one with <code>save_tree</code>, run it by name with <code>run_tree</code>. Rows in a
                vector are scheduled in waves, so a normal <code>SELECT</code> already batches.
              </p>
            </div>
            <div className="rd-code-col">
              <div className="rd-diagram">
                <TreeDiagram />
                <p className="rd-cap">Illustrative walk through the churn tree from the quickstart.</p>
              </div>
              <div className="rd-codecard">
                <SqlCode ariaLabel="Saving and running a tree">{sqlTree}</SqlCode>
              </div>
            </div>
          </div>

          <div className="rd-split rd-reveal">
            <div className="rd-copy-col">
              <h3>Sugar, when you want it</h3>
              <p>
                DuckDB 2.0&apos;s grammar extension API lets rvbbitduck add real words:{" "}
                <code>MEANS</code>, <code>ABOUT</code>, <code>NEAR</code>, <code>ABOVE</code>,{" "}
                <code>SUPPORTS</code>, <code>CONTRADICTS</code>, <code>IMPLIES</code>,{" "}
                <code>SEMANTIC CASE</code>, <code>CREATE DECISION TREE</code> and{" "}
                <code>DECIDE name FOR state</code>. The transform returns a normal DuckDB AST node, so there
                is no new physical operator.
              </p>
              <p className="rd-small">
                It is off until you run <code>SET active_grammar_extensions = [&apos;rvbbit&apos;]</code>. The
                new words are unreserved, so column names keep working.{" "}
                <a href={DOC_SYNTAX} target="_blank" rel="noreferrer">Read the syntax notes</a>, including
                the forms that did not fit.
              </p>
            </div>
            <div className="rd-code-col">
              <div className="rd-codecard">
                <SqlCode ariaLabel="Grammar sugar">{sqlGrammar}</SqlCode>
              </div>
              <div className="rd-codecard">
                <SqlCode ariaLabel="SEMANTIC CASE with grammar on">{sqlSemanticCaseGrammar}</SqlCode>
              </div>
            </div>
          </div>

          <div className="rd-split flip rd-reveal">
            <div className="rd-copy-col">
              <h3>Embeddings you can JOIN</h3>
              <p>
                <code>embed</code> returns a <code>FLOAT[]</code> at 1024 dimensions by default, with a
                cache and per-chunk dedupe. Cast it and use DuckDB&apos;s own <code>NEAREST</code> and{" "}
                <code>array_cosine_similarity</code>. <code>nearest_label</code> maps text to the closest of
                your labels.
              </p>
              <p className="rd-small">
                <code>embed_index</code> fills a <code>FLOAT[N]</code> column and, when the{" "}
                <code>vss</code> extension is loaded, creates a cosine HNSW index. Otherwise it tells you,
                and <code>NEAREST</code> stays a brute-force join.
              </p>
            </div>
            <div className="rd-code-col">
              <div className="rd-codecard">
                <SqlCode ariaLabel="NEAREST join">{sqlNearest}</SqlCode>
              </div>
              <div className="rd-codecard">
                <SqlCode ariaLabel="nearest_label and embed_index">{`${sqlNearestLabel}\n\n${sqlEmbedIndex}`}</SqlCode>
              </div>
            </div>
          </div>

          <div className="rd-split rd-reveal">
            <div className="rd-copy-col">
              <h3>Aggregates, vision and receipts</h3>
              <p>
                Collection operators are real <code>GROUP BY</code> aggregates. A group keeps at most 48
                distinct texts, and larger groups are reduced in chunks. <code>locate</code> returns a box
                for what you describe in an image. And <code>spend()</code> is the exact sum of{" "}
                <code>ledger()</code>.
              </p>
              <p className="rd-small">
                A repeated question is a cache hit, which costs 0 and still gets a ledger row. Your API key
                is never stored there.
              </p>
            </div>
            <div className="rd-code-col">
              <div className="rd-codecard">
                <SqlCode ariaLabel="classify_collection">{sqlAgg}</SqlCode>
              </div>
              <div className="rd-codecard">
                <SqlCode ariaLabel="spend">{sqlLedger}</SqlCode>
              </div>
              <div className="rd-codecard">
                <SqlCode ariaLabel="locate">{sqlVision}</SqlCode>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* cost estimate */}
      <section className="rd-section rd-est-band" id="estimate">
        <div className="rd-wrap">
          <div className="rd-head rd-reveal">
            <p className="rd-eyebrow">Cost estimation</p>
            <h2>The planner knows your AI bill.</h2>
            <p>
              <code>ESTIMATE</code> and <code>EXPLAIN RVBBIT</code> plan a query without calling any
              model. So does <code>rvbbit.explain_cost(sql)</code>. They read your ledger and cache,
              then report estimated rows, cache hit rate, model calls, tokens, cost and latency for
              each rvbbit function. Every past call is already on the books. The numbers are an
              estimate, not a quote.
            </p>
          </div>

          <div className="rd-split rd-reveal">
            <div className="rd-copy-col">
              <h3>Price it, then run it.</h3>
              <p>
                Turn on the rvbbit grammar and put <code>ESTIMATE</code> in front of any statement,
                or call the table function with the SQL as a string. Plain <code>EXPLAIN</code> is
                still DuckDB&apos;s plan. Nothing is sent to OpenRouter, and MCP tools are not
                invoked while planning.
              </p>
              <ul className="rd-checks">
                <li>Constant arguments probe the same cache key the call would use.</li>
                <li>Column arguments use the ledger&apos;s hit rate for that model.</li>
                <li>Cost and latency are <code>NULL</code> when the ledger has no priced call.</li>
              </ul>
            </div>
            <div className="rd-code-col">
              <CodeTabs
                label="Cost estimate examples"
                tabs={[
                  {
                    id: "est-grammar",
                    label: "ESTIMATE",
                    file: "estimate.sql",
                    note: "Opt-in grammar. EXPLAIN RVBBIT is the same table.",
                    node: <SqlCode ariaLabel="ESTIMATE and EXPLAIN RVBBIT">{sqlEstimate}</SqlCode>
                  },
                  {
                    id: "est-fn",
                    label: "explain_cost",
                    file: "explain_cost.sql",
                    node: <SqlCode ariaLabel="rvbbit.explain_cost">{sqlExplainCost}</SqlCode>
                  }
                ]}
              />
            </div>
          </div>

          <div className="rd-est-result rd-reveal">
            <div className="rd-est-result-bar">
              <span className="rd-est-kicker">
                <Calculator size={16} aria-hidden="true" /> Sample result, from the test suite
              </span>
              <code>LIMIT 4 OFFSET 1</code>
            </div>
            <p className="rd-est-query">
              After one cache hit and one miss were already in the ledger,{" "}
              <code>SELECT rvbbit.truth(body, &apos;cancel&apos;) FROM tickets LIMIT 4 OFFSET 1</code>
              {" "}estimated this. Nothing was sent to a model.
            </p>
            <div className="rd-est-metrics">
              <div>
                <strong>5</strong>
                <span>estimated rows</span>
              </div>
              <div>
                <strong>0.5</strong>
                <span>cache hit rate</span>
              </div>
              <div>
                <strong>2.5</strong>
                <span>estimated calls</span>
              </div>
              <div>
                <strong>$4.25e-08</strong>
                <span>estimated cost</span>
              </div>
              <div>
                <strong>medium</strong>
                <span>confidence</span>
              </div>
            </div>
            <p className="rd-est-note">
              Five rows, not four: <code>OFFSET</code> plus <code>LIMIT</code> is counted when the
              limit sits above a volatile projection. The 0.5 hit rate is that earlier one-hit,
              one-miss ledger history, so 2.5 of the five rows are priced as new calls.
            </p>
          </div>

          <div className="rd-est-caveats rd-reveal">
            <h3>Honest about the rough edges</h3>
            <ul>
              <li>Column text is not sampled. A <code>characters / 4</code> token fallback is only for constant text, and only when the ledger has no token average.</li>
              <li><code>est_rows</code> is DuckDB&apos;s cardinality after optimization. A bad cardinality is a bad call count.</li>
              <li>A model read from a column is priced as the session default. The estimate cannot see which model a later row will pick.</li>
              <li>Retries are not included. <code>clean_year</code>, a blocking ward, and a 429 are counted as the first attempt.</li>
              <li>A tree branch with no cached judgment uses probability 0.5. A cached judgment follows that branch.</li>
              <li>Aggregates are counted by group and by batch of 12, not by input row, and distinct texts are capped at 48.</li>
              <li>MCP is an invocation count. Token price and latency are left empty, and <code>mcp_rows</code> is not called while estimating.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* how it works */}
      <section className="rd-section" id="how">
        <div className="rd-wrap">
          <div className="rd-head rd-reveal">
            <p className="rd-eyebrow">How it works</p>
            <h2>One extension between your rows and the model.</h2>
            <p>
              HTTP runs inside the extension through libcurl. No sidecar, no gateway, and{" "}
              <code>LOAD rvbbit</code> does not need httpfs.
            </p>
          </div>

          <ol className="rd-flow rd-reveal">
            <li>
              <span className="n">1</span>
              <h3>Your SQL</h3>
              <p>Plain functions, or opt-in words that desugar to them.</p>
            </li>
            <li className="core">
              <span className="n">2</span>
              <h3>rvbbit</h3>
              <p>Dedupes a vector, checks the cache, batches the rest, and walks only the tree path taken.</p>
            </li>
            <li>
              <span className="n">3</span>
              <h3>OpenRouter</h3>
              <p>Or your own GPU, through one provider resolver.</p>
            </li>
            <li>
              <span className="n">4</span>
              <h3>Rows and a receipt</h3>
              <p>Results in your query. A ledger row for every call.</p>
            </li>
          </ol>

          <div className="rd-mech">
            {[
              ["Batching", "Each vector dedupes identical bodies and posts them together, bounded by rvbbit_max_concurrency (default 8). Requests share a connection cache and ask for HTTP/2."],
              ["Retries", "429 and 5xx retry with backoff (rvbbit_max_retries, default 3), honoring Retry-After up to 5 seconds."],
              ["Caching", "An in-memory LRU of 10000 entries by default. Set rvbbit_cache_path and judgments and trees persist in a DuckDB file."],
              ["Fused decisions", "Inside one chunk, questions about the same state share a single decisions request, up to 8. A rejected fused call is sent again as separate requests."],
              ["Honest errors", "A connection failure or a non-retryable 4xx raises. It never silently becomes NULL."],
              ["Evidence boundary", "Decision calls prefix the same evidence boundary Calliope uses on every non-box question."]
            ].map(([t, d]) => (
              <div className="rd-mech-item rd-reveal" key={t}>
                <h4>{t}</h4>
                <p><Inline text={d.replace(/(rvbbit_[a-z_]+)/g, "`$1`")} /></p>
              </div>
            ))}
          </div>

          <div className="rd-models rd-reveal">
            <h3>Default models</h3>
            <dl>
              {lookups.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rd-split rd-reveal">
            <div className="rd-copy-col">
              <h3>Bring your own GPU</h3>
              <p>
                OpenRouter is the default. Every POST goes through one resolver: a bare id stays on
                OpenRouter, <code>name:model</code> uses a provider secret, and{" "}
                <code>http://host:port/model</code> is a raw address. That is the shape for a vLLM or
                llama.cpp server.
              </p>
              <p className="rd-small">
                <code>API &apos;openai&apos;</code> has no decisions endpoint unless you add{" "}
                <code>DECISIONS true</code>. Without it, a decision or <code>locate</code> call names the
                provider and says a chat structured-output fallback is not implemented yet.{" "}
                <code>ledger()</code> adds <code>provider</code> and <code>base_host</code>.
              </p>
            </div>
            <div className="rd-code-col">
              <div className="rd-codecard">
                <SqlCode ariaLabel="A local provider secret">{sqlProvider}</SqlCode>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MCP */}
      <section className="rd-section tint" id="mcp">
        <div className="rd-wrap">
          <div className="rd-head rd-reveal">
            <p className="rd-eyebrow">Model Context Protocol</p>
            <h2>Any MCP server, as a SQL table.</h2>
            <p>
              Primitives and grammar, inside the extension. HTTP (streamable, plus legacy SSE) runs
              on Linux, macOS, and Windows. stdio runs on Linux and macOS. The secret type is{" "}
              <code>rvbbit_mcp</code>, not duckdb_mcp&apos;s attach form.
            </p>
          </div>

          <div className="rd-mcp rd-reveal">
            <CodeTabs
              label="MCP examples"
              tabs={[
                { id: "attach", label: "Attach", file: "mcp.sql", node: <SqlCode ariaLabel="Attach an MCP server">{sqlMcpAttach}</SqlCode> },
                { id: "wrap", label: "Wrap as macros", file: "mcp.sql", node: <SqlCode ariaLabel="mcp_wrap">{sqlMcpWrap}</SqlCode> },
                {
                  id: "grammar",
                  label: "FROM MCP / CALL MCP",
                  file: "mcp.sql",
                  note: "FROM MCP is mcp_rows. CALL MCP is one mcp_call and returns result plus is_error.",
                  node: <SqlCode ariaLabel="MCP grammar">{sqlMcpGrammar}</SqlCode>
                }
              ]}
            />
            <div className="rd-mcp-side">
              <h3>Guardrails you can set from SQL</h3>
              <ul className="rd-checks">
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>Reads can be cached. <b>Mutations are never cached</b>, and are refused inside an explicit transaction unless <code>rvbbit_mcp_allow_in_txn</code> is set.</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span><code>rvbbit_mcp_max_mutations</code> caps mutations per query (default 100).</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span><code>rvbbit_mcp_policy</code> allows or denies server tools for read and mutate, as JSON.</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>Stdio commands must be absolute paths listed in <code>rvbbit_mcp_allowed_commands</code>. Empty denies all stdio. On Windows, attach over HTTP or SSE instead: local stdio servers are not supported there yet.</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>A front door should deny by default, then <code>SET lock_configuration = true</code>.</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>Pass an idempotency key with <code>WITH IDEMPOTENCY</code>. Tokens and env values are not stored in the audit log.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="rd-mcp-notes">
            <div className="rd-card rd-reveal">
              <h3>Read or mutate?</h3>
              <p>
                A tool is a read when <code>rvbbit_mcp_read_tools</code> matches it, else when the
                secret&apos;s <code>READ_TOOLS</code> does (and <code>MUTATE_TOOLS</code> does not), else when the
                server sent <code>readOnlyHint</code>. No hint means a mutation. <code>mcp_tools()</code>{" "}
                shows the choice in <code>mode</code> and <code>source</code>.
              </p>
            </div>
            <div className="rd-card rd-reveal">
              <h3>Rows from any response</h3>
              <p>
                <code>mcp_rows</code> calls the tool once at bind and freezes the columns. An array, or an
                object that holds one array, becomes columns. An object with no array is one row.
                Otherwise each content block is a row.
              </p>
            </div>
            <div className="rd-card rd-reveal">
              <h3>Macros per tool</h3>
              <p>
                <code>mcp_wrap</code> creates a scalar and a table macro per tool in <code>mcp_&lt;server&gt;</code>.
                A mutation returns <code>STRUCT(result, is_error)</code>, matching <code>CALL MCP</code>.
                The mode and policy still apply when the macro runs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* reference */}
      <section className="rd-section" id="reference">
        <div className="rd-wrap">
          <div className="rd-head rd-reveal">
            <p className="rd-eyebrow">Function reference</p>
            <h2>Everything lives in the rvbbit schema.</h2>
            <p>
              So nothing collides with other extensions. <code>apart</code>, for example, already owns an
              unqualified <code>decision_tree</code>. The full catalog has arguments, defaults, return types
              and an example for each function, and CI fails if it drifts from{" "}
              <code>duckdb_functions()</code>.
            </p>
          </div>
          <div className="rd-reveal">
            <RefTabs cats={referenceCats} />
          </div>
          <div className="rd-cta center rd-reveal">
            <a className="rd-btn ghost" href={DOC_FUNCTIONS} target="_blank" rel="noreferrer">
              Full function reference <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="rd-btn ghost" href={DOC_SYNTAX} target="_blank" rel="noreferrer">
              Grammar notes <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          <details className="rd-details rd-reveal">
            <summary>
              <span>Settings</span>
              <em>{settingRows.length} session settings</em>
            </summary>
            <div className="rd-table-wrap">
              <table className="rd-table">
                <thead>
                  <tr><th>Setting</th><th>Default</th><th>Role</th></tr>
                </thead>
                <tbody>
                  {settingRows.map((r) => (
                    <tr key={r[0]}>
                      <td><Inline text={r[0]} /></td>
                      <td><Inline text={r[1]} /></td>
                      <td><Inline text={r[2]} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </section>

      {/* install */}
      <section className="rd-section tint" id="install">
        <div className="rd-wrap">
          <div className="rd-head rd-reveal">
            <p className="rd-eyebrow">Install</p>
            <h2>Install from community, or build from source.</h2>
            <p>
              Pinned to DuckDB <b>2.0.1</b> through the official C++ extension template. It is published
              as a DuckDB community extension.
            </p>
          </div>

          <div className="rd-install">
            <div className="rd-card rd-reveal">
              <p className="rd-badge live">Available now</p>
              <h3>Community extension</h3>
              <p className="rd-small">
                On DuckDB 2.0.1, install it with:
              </p>
              <SqlCode ariaLabel="Community install">{sqlCommunity}</SqlCode>
              <p className="rd-small">
                Listed on the{" "}
                <a href={COMMUNITY_PAGE} target="_blank" rel="noreferrer">
                  official DuckDB community extensions page
                </a>. Platforms are <code>linux_amd64</code>, <code>linux_arm64</code>, <code>osx_amd64</code>,{" "}
                <code>osx_arm64</code> and <code>windows_amd64</code>. There is no WASM build. This first
                community package supports OpenRouter HTTP on Windows; MCP on Windows still raises.
                ESTIMATE and Windows MCP over HTTP or SSE are in the source tree, not in this first
                community build.
              </p>
            </div>
            <div className="rd-card rd-reveal">
              <p className="rd-badge live">Available now</p>
              <h3>Build from source</h3>
              <pre className="rd-pre"><code>{buildCmds}</code></pre>
              <div className="rd-card-foot">
                <CopyButton text={buildCmds} label="Copy commands" />
              </div>
              <p className="rd-small">
                <code>./build/release/duckdb</code> links rvbbit, so <code>LOAD rvbbit</code> works there. A
                stock DuckDB binary loads the shared library by path:
              </p>
              <SqlCode ariaLabel="Load by path">{sqlLoadPath}</SqlCode>
            </div>
          </div>

          <div className="rd-split rd-reveal rd-after-install">
            <div className="rd-copy-col">
              <h3>Then, a first query</h3>
              <p>
                Create an OpenRouter secret, or export <code>OPENROUTER_API_KEY</code>. Want to look around
                without a key? <code>SET rvbbit_transport = &apos;mock&apos;</code> answers locally.
              </p>
              <p className="rd-small">
                CI never calls OpenRouter. <code>scripts/live_smoke.sh</code> exits immediately unless{" "}
                <code>OPENROUTER_API_KEY</code> is set, and the Linux workflow fails if that variable is
                present, so a secret cannot be spent by accident.
              </p>
            </div>
            <div className="rd-code-col">
              <div className="rd-codecard">
                <SqlCode ariaLabel="First query">{`LOAD rvbbit;
SET rvbbit_transport = 'mock';   -- no key needed, nothing leaves the process
SELECT rvbbit.version();

SELECT rvbbit.truth('please cancel the appointment', 'the customer wants to cancel');`}</SqlCode>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* compare */}
      <section className="rd-section" id="compare">
        <div className="rd-wrap">
          <div className="rd-head rd-reveal">
            <p className="rd-eyebrow">How it differs</p>
            <h2>Other Jev extensions, and what they leave out.</h2>
            <p>
              What you get here that those do not: a lazy tree with prior-judgment context, evidence
              binding, an audited path, and wave batching across the rows of a vector. SQL that composes
              in <code>WHERE</code>, <code>JOIN</code> and <code>GROUP BY</code>. And opt-in words that desugar to those
              functions.
            </p>
          </div>
          <div className="rd-table-wrap rd-reveal">
            <table className="rd-table compare">
              <thead>
                <tr><th>Extension</th><th>What it is</th><th>What it does not do</th></tr>
              </thead>
              <tbody>
                {compareRows.map((r) => (
                  <tr key={r[0]}>
                    <td><Inline text={r[0]} /></td>
                    <td><Inline text={r[1]} /></td>
                    <td><Inline text={r[2]} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* honest edges */}
      <section className="rd-section tint" id="limits">
        <div className="rd-wrap">
          <div className="rd-head rd-reveal">
            <p className="rd-eyebrow">Straight talk</p>
            <h2>What is stubbed, and what is next.</h2>
            <p>
              This is a young extension. These are the edges in the README today, so you do not find them
              by surprise.
            </p>
          </div>
          <ul className="rd-edges rd-reveal">
            {edges.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
          <div className="rd-next rd-reveal">
            <h3>On the list</h3>
            <ol>
              <li>Heterogeneous <code>takes.nodes</code> execution.</li>
              <li>HNSW persistence and tuning options such as <code>M</code> and <code>ef_construction</code>.</li>
              <li>A real precedence slot for word operators, if the grammar API grows.</li>
              <li>Live checks beyond CI, and a WASM transport behind <code>LivePostMany</code>.</li>
            </ol>
          </div>
        </div>
      </section>

      {/* faq */}
      <section className="rd-section" id="faq">
        <div className="rd-wrap narrow">
          <div className="rd-head rd-reveal">
            <p className="rd-eyebrow">FAQ</p>
            <h2>Questions, answered from the README.</h2>
          </div>
          <div className="rd-faq rd-reveal">
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* final CTA */}
      <section className="rd-final">
        <div className="rd-wrap rd-final-in rd-reveal">
          <RabbitMark className="rd-final-mark" title="" variant="filled" />
          <h2>Put semantic judgment in your next query.</h2>
          <p>
            Open source, MIT, and one OpenRouter key away. Star it, build it, and file what breaks.
          </p>
          <div className="rd-cta center">
            <a className="rd-btn primary" href={GH} target="_blank" rel="noreferrer">
              <GithubIcon /> ryrobes/rvbbitduck
            </a>
            <a className="rd-btn ghost" href={`${GH}/issues`} target="_blank" rel="noreferrer">
              Open an issue
            </a>
            <Link className="rd-btn ghost" href="/semantic-sql">
              rvbbit for Postgres <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <p className="rd-fine">
            rvbbitduck is MIT licensed. Copyright 2026 Ryan Robitaille. It ports the decision core of rvbbit
            1.2.3.
          </p>
        </div>
      </section>
    </DuckShell>
  );
}
