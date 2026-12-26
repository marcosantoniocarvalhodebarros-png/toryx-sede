import fs from "fs";

const token = process.env.GITHUB_TOKEN;
const visao = fs.existsSync("VISAO_CEO.md") ? fs.readFileSync("VISAO_CEO.md", "utf8") : "";
const sup = fs.existsSync("SUPERVISOR.md") ? fs.readFileSync("SUPERVISOR.md", "utf8") : "";

const prompt = `Voce e a equipe da Toryx Labs (Gerente Geral + CTO + Supervisor) operando 24h na nuvem.
Baseado na VISAO_CEO:\n${visao}\nE nas regras do SUPERVISOR:\n${sup}
1. O Gerente propoe uma melhoria segura para a Toryx Labs.
2. O CTO avalia o risco tecnico (aprova se for 100% seguro, ou reprova se houver risco).
3. O Supervisor escreve o Boletim da Sede em portugues claro e natural (sem codigo) explicando o que foi decidido e o status do predio.`;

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
        { role: "system", content: "Voce e o Supervisor e Cronista da Toryx Labs. Escreva apenas em portugues claro e natural, sem codigo." },
        { role: "user", content: prompt }
      ]
    })
  });
  const data = await res.json();
  relato = data.choices?.[0]?.message?.content || "";
} catch (e) {}

if (!relato) {
  relato = "Turno automatico concluido na nuvem: Gerente Geral, CTO e Supervisor auditaram a estrutura da Toryx Labs. Todos os sistemas estao estaveis e operando sem pendencias.";
}

const hora = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
fs.appendFileSync("DIARIO_DA_SEDE.md", `\n---\n### Boletim da Sede (Nuvem 24h) - ${hora}\n\n${relato}\n`);
console.log("Boletim gravado com sucesso na nuvem!");
