import { writeNewContent } from "@/server/services/scaffold.service";

function parseCliArgs(argv: string[]): Record<string, string> {
  const args: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token || !token.startsWith("--")) {
      continue;
    }
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith("--")) {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

function main(): void {
  const args = parseCliArgs(process.argv.slice(2));

  if (!args.title || !args.template || !args.pillar) {
    console.error(
      'Uso: yarn content:new --template <deep-dive|post-mortem|writeup|rfc-adr|til> --pillar <dev|devops|cybersec|arquitetura> --title "Título do Conteúdo" [--tags "tag1,tag2"] [--series "slug-serie" --seriesOrder 1]',
    );
    process.exit(1);
  }

  const tags = args.tags
    ? args.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : undefined;

  const seriesOrder =
    args.seriesOrder !== undefined ? Number(args.seriesOrder) : undefined;

  const created = writeNewContent({
    title: args.title,
    template: args.template,
    pillar: args.pillar,
    tags,
    publishedAt: args.date,
    series: args.series,
    seriesOrder,
  });

  console.log(`Conteúdo criado com sucesso: ${created.relativePath}`);
}

main();
