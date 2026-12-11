import { isGitRepo, hasStagedChanges, stagedDiff, stagedFiles, commit } from "./git.js";
import { createProvider } from "./providers.js";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt.js";

interface Args {
  provider: string;
  model?: string;
  yes: boolean;
  dryRun: boolean;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { provider: process.env.PROVIDER ?? "openai", yes: false, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--provider" || a === "-p") args.provider = argv[++i];
    else if (a === "--model" || a === "-m") args.model = argv[++i];
    else if (a === "--yes" || a === "-y") args.yes = true;
    else if (a === "--dry-run") args.dryRun = true;
    else if (a === "--help" || a === "-h") {
      printHelp();
      process.exit(0);
    }
  }
  return args;
}

function printHelp(): void {
  console.log(`git-commit-gen — generate commit messages from staged diff

Usage: git-commit-gen [options]

Options:
  -p, --provider <name>   openai | anthropic | ollama (default: openai)
  -m, --model <name>      model name (default: provider default)
  -y, --yes               commit without confirmation
  --dry-run               print message only, do not commit
  -h, --help              show help

Env:
  PROVIDER, OPENAI_API_KEY, ANTHROPIC_API_KEY, OLLAMA_BASE_URL, MODEL`);
}

async function confirm(message: string): Promise<boolean> {
  process.stdout.write(`${message}\nCommit? [y/N] `);
  return new Promise((resolve) => {
    process.stdin.resume();
    process.stdin.setEncoding("utf8");
    process.stdin.once("data", (data: string) => {
      process.stdin.pause();
      resolve(data.trim().toLowerCase() === "y");
    });
  });
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (!isGitRepo()) {
    console.error("Not a git repository.");
    process.exit(1);
  }
  if (!hasStagedChanges()) {
    console.error("No staged changes. Run `git add` first.");
    process.exit(1);
  }

  const diff = stagedDiff();
  const files = stagedFiles();
  console.log(`Staged ${files.length} file(s). Generating commit message...`);

  const provider = createProvider(args.provider, {
    apiKey: args.provider === "openai" ? process.env.OPENAI_API_KEY : process.env.ANTHROPIC_API_KEY,
    baseUrl: args.provider === "ollama" ? process.env.OLLAMA_BASE_URL : undefined,
    model: args.model ?? process.env.MODEL,
  });

  const message = await provider.complete([{ role: "user", content: buildUserPrompt(diff, files) }], { systemPrompt: SYSTEM_PROMPT, temperature: 0.3, maxTokens: 300 });
  console.log("\n--- Generated commit message ---");
  console.log(message);
  console.log("-------------------------------\n");

  if (args.dryRun) {
    return;
  }

  if (!args.yes) {
    const ok = await confirm("Use this message?");
    if (!ok) {
      console.log("Aborted.");
      process.exit(0);
    }
  }

  commit(message);
  console.log("Committed.");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});