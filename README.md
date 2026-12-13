# git-commit-gen

Generate conventional commit messages from your staged diff using LLMs (OpenAI, Anthropic, Ollama).

## Features

- Reads `git diff --cached`
- Supports OpenAI, Anthropic, Ollama
- Conventional Commits format
- Interactive confirmation before commit
- `--dry-run` to preview only
- `--yes` to skip confirmation

## Install

```bash
npm i -g git-commit-gen
```

## Usage

```bash
git add .
git-commit-gen
git-commit-gen --provider openai --model gpt-4o-mini
git-commit-gen --dry-run
git-commit-gen -y
```

## Environment

```bash
export OPENAI_API_KEY=sk-...
# or
export ANTHROPIC_API_KEY=sk-ant-...
# or use Ollama locally
export PROVIDER=ollama
```

## License

MIT