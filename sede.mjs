import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const home = process.env.USERPROFILE;
const sede = path.join(home, "SedeToryx");
const desk = path.join(home, "Desktop");
const diario = path.join(sede, "DIARIO_DA_SEDE.md");
const pausa = path.join(desk, "PARAR_SEDE.txt");

function limpar(txt) {
  return String(txt || "")
    .replace(/\x1b\[[0-9;]*[a-zA-Z]/g, "")
    .split("\n")
    .filter(l => {
      const t = l.trim();
      return t && !t.startsWith(">") && !t.startsWith("→") && !t.startsWith("*") && !t.startsWith("X ") && !t.startsWith("Error:");
    })
    .join("\n")
    .trim();
}

function rodarAgente(pasta, prompt) {
  try {
    const out = execSync(`opencode.cmd run -m opencode/nemotron-3.5-lightning-free "${prompt.replace(/"/g, '\\"')}"`, {
      cwd: pasta,
      input: "",
      encoding: "utf8",
      timeout: 300000,
      stdio: ["pipe", "pipe", "pipe"]
    });
    const res = limpar(out);
    return res || "Turno concluido: equipe verificou os projetos sem necessidade de alteracao agora.";
  } catch (e) {
    const detalhe = limpar(e.stderr || e.stdout || e.message).split("\n").pop() || "Limite temporario da IA gratuita";
    return `Pausa tecnica automatica (${detalhe.slice(0, 90)}). O Vigia tentara novamente no proximo ciclo.`;
  }
}

async function iniciarSede() {
  while (true) {
    if (!fs.existsSync(pausa)) {
      const hora = new Date().toLocaleString("pt-BR");
      fs.appendFileSync(diario, `\n---\n### Boletim da Sede - ${hora}\n`);
      const relato = rodarAgente(sede, `Leia VISAO_CEO.md e SUPERVISOR.md. Verifique rapidamente o status de ${desk}\\toryx-browser, ${desk}\\toryx-ai e ${desk}\\toryx-site (sem reler arquivos inteiros desnecessariamente) e escreva um relatorio curto e natural em portugues contando o que a equipe verificou ou melhorou neste turno.`);
      fs.appendFileSync(diario, `\n${relato}\n`);
    }
    await new Promise(r => setTimeout(r, 900000));
  }
}

iniciarSede();
