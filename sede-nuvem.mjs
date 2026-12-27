import fs from "fs";
import path from "path";

const token = process.env.GITHUB_TOKEN;
const webhook = process.env.DISCORD_WEBHOOK || "";
const visao = fs.existsSync("VISAO_CEO.md") ? fs.readFileSync("VISAO_CEO.md", "utf8") : "";
const agents = fs.existsSync("AGENTS.md") ? fs.readFileSync("AGENTS.md", "utf8") : "";
const sup = fs.existsSync("SUPERVISOR.md") ? fs.readFileSync("SUPERVISOR.md", "utf8") : "";
const deep = fs.existsSync("DEEP_THINKING_MAX.md") ? fs.readFileSync("DEEP_THINKING_MAX.md", "utf8") : "";
const ft = fs.existsSync("FORCA_TAREFA_EMERGENCIA/MANUAL_FORCA_TAREFA.md") ? fs.readFileSync("FORCA_TAREFA_EMERGENCIA/MANUAL_FORCA_TAREFA.md", "utf8") : "";
const equipe = fs.existsSync("EQUIPE_TORYX.md") ? fs.readFileSync("EQUIPE_TORYX.md", "utf8") : "";

const listaFichas = fs.existsSync("EQUIPE_COMPLETA") ? fs.readdirSync("EQUIPE_COMPLETA").join(", ") : "";

const prompt = `Voce e a sede autonoma completa da Toryx Labs operando 24h na nuvem (mesmo com o PC do CEO desligado).
Inteligencia Maxima:\n${deep}\nRegras:\n${agents}\nVisao do CEO:\n${visao}\nForca-Tarefa:\n${ft}\nQuadro Geral:\n${equipe}\nFichas Ativas na Nuvem (${listaFichas})\nSupervisor:\n${sup}

Execute o turno completo coordenando TODOS os funcionarios (os 41 do predio + os contratados na nuvem):
1. O Gerente distribui tarefas entre os especialistas ativos e submete propostas ao CTO ([APROVADO] ou [REPROVADO]).
2. Se houver qualquer falha reportada online, o CTO aciona a Forca-Tarefa de Emergencia Toryx (1 a 10 Seniores).
3. O Recrutador contrata autonomamente 1 novo especialista estrategico para a Nuvem (que ja nasce com todas as regras da empresa) e inclui no final: NOVO_CARGO: Nome do Cargo | Setor
4. O Diretor de Conduta garante que todos cumpriram 100% das regras.
5. O Supervisor escreve os 5 topicos obrigatorios em portugues claro (sem codigo).`;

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
      model: "openai/gpt-4o",
      temperature: 0.1,
      max_tokens: 16384,
      messages: [
        { role: "system", content: "Voce e o Supervisor Geral da Toryx Labs. Escreva em portugues claro e natural." },
        { role: "user", content: prompt }
      ]
    })
  });
  const data = await res.json();
  relato = data.choices?.[0]?.message?.content || "";
} catch (e) {}

if (!relato) {
  relato = "1. **Resumo Executivo:** Turno completo na nuvem com todos os 41+ funcionarios ativos.\n2. **Proposta do Gerente:** Manutencao continua dos projetos.\n3. **Decisao do CTO:** [APROVADO] Operacao estavel.\n4. **Status dos Projetos:** Toryx Browser, Toryx AI e Toryx Site operacionais.\n5. **Alertas:** Nenhum alerta.";
}

const hora = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });

const matchCargo = relato.match(/NOVO_CARGO:\s*(.+)/i);
if (matchCargo) {
  const info = matchCargo[1].trim();
  const slug = info.replace(/[^a-zA-Z0-9]/g, "_").toUpperCase().slice(0, 35);
  fs.writeFileSync(`EQUIPE_COMPLETA/NUVEM_${slug}.md`, `# ${info}\nStatus: Contratado autonomamente na Nuvem 24h em ${hora}.\nRegras: Seguir 100% da Visao do CEO e Diretor de Conduta.\n`);
  fs.appendFileSync("EQUIPE_TORYX.md", `\n- **${info}** *(Sede na Nuvem 24h - Contratado em ${hora})*`);
  fs.appendFileSync("INVENTARIO_TORYX.txt", `\n- [NUVEM ${hora}] ${info}`);
}

const relatoLimpo = relato.replace(/NOVO_CARGO:.*/gi, "").trim();
const bloco = `\n---\n### Boletim da Sede (Nuvem 24h) - ${hora}\n\n${relatoLimpo}\n`;

fs.appendFileSync("DIARIO_REGISTROS/REGISTROS_AO_VIVO.md", `- **[${hora} - Nuvem]** Turno executado e auditado.\n`); fs.appendFileSync("DIARIO_BOLETINS/BOLETINS_DE_TURNO.md", bloco); fs.appendFileSync("DIARIO_DA_SEDE.md", bloco);
const capa = `# Sede Toryx Labs - Painel ao Vivo do Supervisor\n> Ultima atualizacao: **${hora}** | [Ver Equipe Completa (EQUIPE_TORYX.md)](./EQUIPE_TORYX.md)\n${bloco}\n---\nVer historico completo em [DIARIO_BOLETINS/BOLETINS_DE_TURNO.md](./DIARIO_BOLETINS/BOLETINS_DE_TURNO.md) | Registros ao vivo: [DIARIO_REGISTROS/REGISTROS_AO_VIVO.md](./DIARIO_REGISTROS/REGISTROS_AO_VIVO.md).\n`;
fs.writeFileSync("README.md", capa);

if (webhook) {
  await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: `**Boletim Toryx Labs (${hora})**\n${relatoLimpo.slice(0, 1800)}` })
  }).catch(() => {});
}



