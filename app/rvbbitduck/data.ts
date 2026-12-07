// Generated from the README of ryrobes/rvbbitduck @ main (25ce323). Do not hand-edit values.
export const compareRows: string[][] = [
  [
    "`decide`",
    "`decision`, `decision_prob`, `decision_choice`, `decision_score` over OpenAI Decisions / Jev. Small batches, low concurrency.",
    "No trees, no grammar, no shared chat operators."
  ],
  [
    "`jev`",
    "`jev`, `jev_prob`, `jev_choice`, `jev_score`, `jev_eval`.",
    "Scalar judgments only."
  ],
  [
    "`querio_jev`",
    "OpenRouter, a disk cache, dedupe, httpfs.",
    "No lazy tree, no path trace."
  ],
  [
    "`typed_ai`",
    "`typed_is`, `typed_pick`, `typed_score`, `typed_box`, budgets.",
    "No tree walk."
  ],
  [
    "`anofox_decide`",
    "Many backends, including ONNX, plus calibration metrics.",
    "No OpenRouter tree language."
  ],
  [
    "`dc`",
    "A fast path and a slow path.",
    "No grammar and no decision tree."
  ],
  [
    "`ai`",
    "A wide LLM suite, including `ai_jev` / `ai_decide`, many providers.",
    "Not a port of rvbbit's tree contract."
  ],
  [
    "`flock`",
    "`llm_complete`, filter, reduce, embeddings, and MODEL/PROMPT objects.",
    "Objects are prompts, not a lazy judged tree."
  ],
  [
    "`apart`",
    "A numeric affine `decision_tree`.",
    "Name collision only. Different function, different schema."
  ]
];
export const referenceCats: [string, string[]][] = [
  [
    "Decisions",
    [
      "truth",
      "truth_score",
      "choose",
      "decide",
      "truth_question",
      "choice_question",
      "semantic_case",
      "prompt"
    ]
  ],
  [
    "Trees",
    [
      "leaf",
      "branch",
      "choice_branch",
      "decision_tree",
      "decision_tree_batch",
      "save_tree",
      "tree",
      "run_tree"
    ]
  ],
  [
    "Catalog operators",
    [
      "means",
      "about",
      "summarize",
      "classify",
      "extract",
      "condense",
      "sentiment",
      "contradicts",
      "supports",
      "implies",
      "clean_year",
      "redact",
      "headline",
      "safe_classify",
      "themes",
      "tags",
      "aspects",
      "entities",
      "keyphrases",
      "exec"
    ]
  ],
  [
    "Aggregates",
    [
      "classify_collection",
      "summarize_collection",
      "consensus",
      "collection_themes"
    ]
  ],
  [
    "Embeddings",
    [
      "embed",
      "similarity",
      "nearest_label",
      "embed_index",
      "knn_text",
      "topics",
      "dedupe_groups",
      "diff"
    ]
  ],
  [
    "Vision and rank",
    [
      "image_part",
      "box_question",
      "locate",
      "truth_rank"
    ]
  ],
  [
    "Ledger",
    [
      "ledger",
      "spend",
      "ledger_reset"
    ]
  ],
  [
    "Cost",
    [
      "explain_cost"
    ]
  ],
  [
    "Operator DDL",
    [
      "create_operator",
      "set_operator_retry",
      "set_operator_wards",
      "set_operator_takes",
      "operators"
    ]
  ],
  [
    "Session",
    [
      "version",
      "key_source",
      "secret_configured",
      "grammar_registered",
      "cache_purge",
      "cache_clear_memory",
      "cache_stats",
      "http_log",
      "http_log_reset",
      "max_post_batch",
      "mock_reset",
      "mock_fail_next",
      "mock_noul"
    ]
  ],
  [
    "MCP",
    [
      "mcp_attach",
      "mcp_detach",
      "mcp_probe",
      "mcp_servers",
      "mcp_tools",
      "mcp_resources",
      "mcp_calls",
      "mcp_call",
      "mcp_text",
      "mcp_rows",
      "mcp_wrap",
      "mcp_unwrap",
      "mcp_args",
      "mcp_is_error"
    ]
  ]
];
export const settingRows: string[][] = [
  [
    "`rvbbit_transport`",
    "`live`",
    "`mock` answers locally. Tests use this."
  ],
  [
    "`rvbbit_max_concurrency`",
    "`8`",
    "In-flight HTTP cap for OpenRouter, and the fallback when a provider secret omits `MAX_CONCURRENCY`. Each provider has its own cap."
  ],
  [
    "`rvbbit_max_retries`",
    "`3`",
    "Extra attempts after 429 or 5xx."
  ],
  [
    "`rvbbit_retry_base_ms`",
    "`200`",
    "First backoff. Later attempts double it, capped at 2s."
  ],
  [
    "`rvbbit_cache_size`",
    "`10000`",
    "LRU entries."
  ],
  [
    "`rvbbit_cache_path`",
    "empty",
    "DuckDB file for `judgments` and `trees`."
  ],
  [
    "`rvbbit_base_url`",
    "empty",
    "Overrides the OpenRouter origin. Named providers and raw addresses keep their own origin."
  ],
  [
    "`rvbbit_decision_model`",
    "empty",
    "Jev model. A bare id stays on OpenRouter. `name:model` uses a provider secret. `http://host:port/model` is a raw address."
  ],
  [
    "`rvbbit_chat_model`",
    "empty",
    "Chat model. Same three forms as `rvbbit_decision_model`."
  ],
  [
    "`rvbbit_embed_model`",
    "empty",
    "Embeddings model. Same three forms. Empty uses the secret or `mongodb/voyage-4`. `voyageai/voyage-4` is rewritten only on OpenRouter."
  ],
  [
    "`rvbbit_vision_model`",
    "empty",
    "`locate`'s model. Empty keeps `typesafe/jev-1.14` on OpenRouter. Same three forms."
  ],
  [
    "`rvbbit_embed_dim`",
    "`0`",
    "`0` uses the secret or 1024. Any other value is the list length `embed` returns and the `dimensions` field sent to OpenRouter."
  ],
  [
    "`rvbbit_reasoning`",
    "`disabled`",
    "`disabled` sends `{\"enabled\": false}`. `none`, `minimal`, `low`, `medium`, and `high` send `{\"effort\": ...}`. `enabled` turns reasoning on."
  ],
  [
    "`rvbbit_timeout_sec`",
    "`60`",
    "Timeout for one POST. Connect timeout is 10 seconds."
  ],
  [
    "`rvbbit_tls_verify`",
    "`true`",
    "Set false only for a local certificate, as `scripts/transport_smoke.sh` does."
  ],
  [
    "`rvbbit_ignore_env`",
    "`false`",
    "Ignore `OPENROUTER_API_KEY`."
  ],
  [
    "`rvbbit_mcp_allowed_commands`",
    "empty",
    "Exact absolute paths allowed to spawn for stdio MCP. Empty denies all stdio. `lock_configuration` freezes it."
  ],
  [
    "`rvbbit_mcp_policy`",
    "empty",
    "JSON, or a path to JSON, allowing or denying server tools for read and mutate. Empty allows every attached tool. `lock_configuration` freezes it."
  ],
  [
    "`rvbbit_mcp_max_mutations`",
    "`100`",
    "MCP mutations allowed in one query. `lock_configuration` freezes it."
  ],
  [
    "`rvbbit_mcp_allow_in_txn`",
    "`false`",
    "Permit a mutation inside `BEGIN`. `lock_configuration` freezes it."
  ],
  [
    "`rvbbit_mcp_server_concurrency`",
    "`4`",
    "In-flight HTTP calls per MCP server. stdio stays at one. `lock_configuration` freezes it."
  ],
  [
    "`rvbbit_mcp_read_tools`",
    "empty",
    "JSON object of server name to tool globs, such as `{\"gh\":[\"read_*\",\"list_*\"]}`. A match forces a read. `lock_configuration` freezes it."
  ]
];
