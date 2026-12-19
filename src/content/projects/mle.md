---
index: "07"
name: "MLE Platform"
repo: "octadecimal/mle"
defaultBranch: "master"
category: "Developer Tools"
categorySlug: "devtools"
status: "active"
year: "2026"
tagline: "Python 3.13 LLM engineering platform for offline evaluation, shadow diffing, and deterministic rollouts."
homeTagline: "LLM eval harness, shadow diffing & deterministic rollout control."
summary: "A six-package Python 3.13 and uv workspace for developing, evaluating, and promoting LLM features safely—combining versioned prompt/pipeline registries, offline policy and format gates, online shadow diffing, and a deterministic full/shadow/canary rollout control plane."
homeSummary: "Six-package Python 3.13 / uv LLM engineering platform unifying offline eval gates, online shadow diffing, and deterministic canary/shadow/full rollouts."
peekCaption: "Vector schematic — Registry & Eval → Rollout Control → Runtime & CLI"
primaryLanguage: "Python"
languageColor: "#38bdf8"
languages:
  - name: "Python"
    percent: 98
    color: "#38bdf8"
  - name: "Jinja"
    percent: 1
    color: "#fb923c"
  - name: "Shell / Batch"
    percent: 1
    color: "#7ee787"
stack:
  - "Python 3.13"
  - "uv Workspace"
  - "Jinja"
  - "Eval Harness"
  - "Rollout Control"
homeStack:
  - "Python 3.13"
  - "uv"
  - "Eval Harness"
  - "Rollouts"
highlights:
  - "Six modular uv packages: mle-contracts, mle-registry, mle-eval, mle-rollout, mle-runtime, and mle-feature"
  - "Offline evaluation harness comparing candidate versions against baselines with policy and format safety gates"
  - "Deterministic full/shadow/canary traffic routing with shadow-diff regression checks and dry-run/apply promotion"
layers:
  - name: "Registry & Eval"
    detail: "Versioned Jinja prompts, YAML pipelines, golden datasets & safety gates"
  - name: "Rollout Control"
    detail: "Deterministic canary/shadow/full routing, health evaluation & rollback"
  - name: "Runtime & CLI"
    detail: "Shared contracts, online shadow diffing & feature scaffolding CLI"
media: []
githubUrl: "https://github.com/octadecimal/mle"
accentHex: "#10b981"
---
