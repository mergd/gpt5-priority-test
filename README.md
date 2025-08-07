## gpt-5 vs gpt-5-fast one-shot bench

Benchmarks five tasks using OpenAI Responses API v5:
- Plain prompt
- Tool-call loop
- Web search (hosted tool)
- Reasoning (CoT-light)
- Multimodal (image + text)

### Setup
1) Create `.env` with your key

```
OPENAI_API_KEY=sk-...
```

2) Install

```
pnpm install
```

3) Run (fish):

```
load_env_vars .env; pnpm bench -- --priority
```

Use `--priority` to enable `service_tier: "priority"`.

