import fs from "fs";

async function auditarOnline() {
  const falhas = [];
  try {
    const res = await fetch("https://vercel.app", { redirect: "follow" });
    if (!res.ok) {
      falhas.push(`Site toryx-ia.vercel.app respondeu com status HTTP ${res.status}.`);
    } else {
      const html = await res.text();
      if (html.includes("(Imagem)")) falhas.push("Texto '(Imagem)' encontrado no HTML publicado.");
      if (!html.includes("rel=\"icon\"") && !html.includes("rel='icon'")) falhas.push("Favicon ausente na versao online.");
    }
  } catch (e) {
    falhas.push("Nao foi possivel alcancar https://vercel.app durante a varredura na nuvem.");
  }

  const hora = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  if (falhas.length > 0) {
    fs.appendFileSync("DIARIO_DA_SEDE.md", `\n> **[INSPETOR NUVEM 24H -> CTO - ${hora}]:** Falhas detectadas online com PC desligado:\n${falhas.map(f => `  - ${f}`).join("\n")}\n`);
  }
}

auditarOnline();
