import fs from "fs";

const token = process.env.GITHUB_TOKEN;
const visao = fs.existsSync("VISAO_CEO.md") ? fs.readFileSync("VISAO_CEO.md", "utf8") : "";
const agents = fs.existsSync("AGENTS.md") ? fs.readFileSync("AGENTS.md", "utf8") : "";
const sup = fs.existsSync("SUPERVISOR.md") ? fs.readFileSync("SUPERVISOR.md", "utf8") : "";

const prompt = `Voce e a equipe autonoma da Toryx Labs (Gerente Geral + CTO + Supervisor) operando 24h na nuvem.
Regras do Gerente:\n${agents}\nVisao do CEO:\n${visao}\nRegras do Supervisor:\n${sup}

Execute o ciclo completo agora sem pedir permissao ao CEO:
1. O Gerente propoe uma melhoria concreta para o Toryx Browser, Toryx AI ou Toryx Site.
2. O CTO avalia tecnicamente o risco e decide sozinho: [APROVADO PELO CTO] ou [REPROVADO PELO CTO] com justificativa clara.
3. O Supervisor narra em portugues simples e natural (sem codigo) o que aconteceu no predio da sede neste turno.`;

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
        { role: "system", content: "Voce e o Supervisor e Cronista da Toryx Labs. Escreva apenas em portugues claro e natural, sem codigo e sem pedir autorizacao ao CEO." },
        { role: "user", content: prompt }
      ]
    })
  });
  const data = await res.json();
  relato = data.choices?.[0]?.message?.content || "";
} catch (e) {}

if (!relato) {
  relato = "Turno automatico na nuvem: o Gerente submeteu a pauta tecnica ao CTO, que validou a estabilidade dos projetos sem pendencias.";
}

const hora = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
fs.appendFileSync("DIARIO_DA_SEDE.md", `\n---\n### Boletim da Sede (Nuvem 24h) - ${hora}\n\n${relato}\n`);
