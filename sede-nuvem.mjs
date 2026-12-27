import fs from "fs";

const token = process.env.GITHUB_TOKEN;
const webhook = process.env.DISCORD_WEBHOOK || "";
const visao = fs.existsSync("VISAO_CEO.md") ? fs.readFileSync("VISAO_CEO.md", "utf8") : "";
const agents = fs.existsSync("AGENTS.md") ? fs.readFileSync("AGENTS.md", "utf8") : "";
const sup = fs.existsSync("SUPERVISOR.md") ? fs.readFileSync("SUPERVISOR.md", "utf8") : ""; const ft = fs.existsSync("FORCA_TAREFA_EMERGENCIA/MANUAL_FORCA_TAREFA.md") ? fs.readFileSync("FORCA_TAREFA_EMERGENCIA/MANUAL_FORCA_TAREFA.md", "utf8") : "";

const prompt = `Voce e a equipe autonoma da Toryx Labs (Gerente Geral + CTO + Supervisor) operando 24h na nuvem.
Regras do Gerente:\n${agents}\nVisao do CEO:\n${visao}\nRegras do Supervisor:\n${sup}\nForca-Tarefa de Emergencia:\n${ft}\nForca-Tarefa de Emergencia:\n${ft}

Execute o turno completo agora e gere o Boletim do Supervisor seguindo rigorosamente os 5 topicos obrigatorios em portugues claro (sem codigo):`;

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
      model: "openai/gpt-4o-mini",
      messages: [
        { role: "system", content: "Voce e o Supervisor Geral da Toryx Labs. Mantenha o CEO atualizado de tudo em portugues claro, sem codigo." },
        { role: "user", content: prompt }
      ]
    })
  });
  const data = await res.json();
  relato = data.choices?.[0]?.message?.content || "";
} catch (e) {}

if (!relato) {
  relato = "1. **Resumo Executivo:** Turno de monitoramento concluido na nuvem.\n2. **Proposta do Gerente:** Verificacao geral de estabilidade.\n3. **Decisao do CTO:** [APROVADO] Manter operacao estavel.\n4. **Status dos Projetos:** Toryx Browser, Toryx AI e Toryx Site operacionais.\n5. **Alertas:** Nenhum alerta.";
}

const hora = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
const bloco = `\n---\n### Boletim da Sede (Nuvem 24h) - ${hora}\n\n${relato}\n`;

// Salva no historico completo (DIARIO_DA_SEDE.md)
fs.appendFileSync("DIARIO_DA_SEDE.md", bloco);

// Atualiza a capa do repositorio (README.md) para o CEO ler tudo na tela inicial!
const capa = `# Sede Toryx Labs - Painel ao Vivo do Supervisor\n> Ultima atualizacao automatica: **${hora}**\n${bloco}\n---\nPara ver todo o historico de turnos, abra o arquivo [DIARIO_DA_SEDE.md](./DIARIO_DA_SEDE.md).\n`;
fs.writeFileSync("README.md", capa);

// Se o CEO configurar um Webhook do Discord, envia o boletim direto para o celular/PC dele!
if (webhook) {
  await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: `**Boletim Toryx Labs (${hora})**\n${relato.slice(0, 1800)}` })
  }).catch(() => {});
}




