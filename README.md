# git-commit-gen

Generate conventional commit messages from your staged diff using LLMs.

## Install

```bash
npm i -g git-commit-gen
```

## Usage

```bash
git add .
git-commit-gen
# or
git-commit-gen --provider openai --model gpt-4o-mini
```

## Features

- Reads `git diff --cached`
- Supports OpenAI, Anthropic, Ollama
- Conventional Commits format
- Interactive confirmation before commit

## License

MIT