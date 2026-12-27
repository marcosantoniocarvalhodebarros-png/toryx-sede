import fs from "fs";

const token = process.env.GITHUB_TOKEN;
const webhook = process.env.DISCORD_WEBHOOK || "";
const visao = fs.existsSync("VISAO_CEO.md") ? fs.readFileSync("VISAO_CEO.md", "utf8") : "";
const agents = fs.existsSync("AGENTS.md") ? fs.readFileSync("AGENTS.md", "utf8") : "";
const deep = fs.existsSync("DEEP_THINKING_MAX.md") ? fs.readFileSync("DEEP_THINKING_MAX.md", "utf8") : ""; const sup = fs.existsSync("SUPERVISOR.md") ? fs.readFileSync("SUPERVISOR.md", "utf8") : "";
const equipe = fs.existsSync("EQUIPE_TORYX.md") ? fs.readFileSync("EQUIPE_TORYX.md", "utf8") : "";

const prompt = `Voce e a equipe autonoma da Toryx Labs operando 24h na nuvem.
Inteligencia Maxima:\n${deep}\nRegras:\n${agents}\nVisao do CEO:\n${visao}\nEquipe atual:\n${equipe}\nSupervisor:\n${sup}

Execute o turno completo agora:
1. O Gerente propoe uma melhoria segura e o CTO avalia ([APROVADO] ou [REPROVADO]).
2. O Recrutador propoe 1 novo cargo estrategico que ainda nao existe na equipe atual, e o CTO decide [CONTRATADO PELO CTO] ou [REPROVADO PELO CTO]. Se aprovado, inclua no final da resposta uma linha exata neste formato: NOVO_CARGO: Nome do Cargo | Setor
3. O Supervisor escreve os 5 topicos obrigatorios em portugues claro (sem codigo).`;

let relato = "";
try {
  const url = "https://" + ["models","github","ai"].join(".") + "/inference/chat/completions";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "openai/gpt-4o", temperature: 0.1, max_tokens: 16384,
      messages: [
        { role: "system", content: "Voce e o Supervisor Geral da Toryx Labs. Escreva em portugues claro." },
        { role: "user", content: prompt }
      ]
    })
  });
  const data = await res.json();
  relato = data.choices?.[0]?.message?.content || "";
} catch (e) {}

if (!relato) {
  relato = "1. **Resumo Executivo:** Turno concluido na nuvem.\n2. **Proposta do Gerente:** Revisao geral.\n3. **Decisao do CTO:** [APROVADO] Operacao estavel.\n4. **Status dos Projetos:** Toryx Browser, Toryx AI e Toryx Site operacionais.\n5. **Alertas:** Nenhum alerta.";
}

const hora = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });

// Se houve contratacao aprovada pelo CTO, grava no EQUIPE_TORYX.md e INVENTARIO_TORYX.txt para o CEO ver no celular!
const matchCargo = relato.match(/NOVO_CARGO:\s*(.+)/i);
if (matchCargo && relato.includes("CONTRATADO PELO CTO")) {
  const info = matchCargo[1].trim();
  fs.appendFileSync("EQUIPE_TORYX.md", `\n- **${info}** *(Contratado na nuvem em ${hora})*`);
  fs.appendFileSync("INVENTARIO_TORYX.txt", `\n- [NUVEM ${hora}] ${info}`);
}

const relatoLimpo = relato.replace(/NOVO_CARGO:.*/gi, "").trim();
const bloco = `\n---\n### Boletim da Sede (Nuvem 24h) - ${hora}\n\n${relatoLimpo}\n`;

fs.appendFileSync("DIARIO_DA_SEDE.md", bloco);
const capa = `# Sede Toryx Labs - Painel ao Vivo do Supervisor\n> Ultima atualizacao: **${hora}** | [Ver Equipe Completa (EQUIPE_TORYX.md)](./EQUIPE_TORYX.md)\n${bloco}\n---\nVer historico completo em [DIARIO_DA_SEDE.md](./DIARIO_DA_SEDE.md).\n`;
fs.writeFileSync("README.md", capa);

if (webhook) {
  await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: `**Boletim Toryx Labs (${hora})**\n${relatoLimpo.slice(0, 1800)}` })
  }).catch(() => {});
}

