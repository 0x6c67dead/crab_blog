import { validateAllContent } from "@/server/services/scaffold.service";

function main(): void {
  const report = validateAllContent();

  if (!report.ok) {
    console.error("Falha na validação do conteúdo:");
    for (const issue of report.issues) {
      console.error(` - [${issue.file}] ${issue.message}`);
    }
    process.exit(1);
  }

  console.log(
    `Conteúdo válido: ${report.postsCount} posts, ${report.tilsCount} TILs, ${report.seriesCount} séries.`,
  );
}

main();
