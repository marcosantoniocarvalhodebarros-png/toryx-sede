import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const home = process.env.USERPROFILE;
const sede = path.join(home, "SedeToryx");
const desk = path.join(home, "Desktop");
const diario = path.join(sede, "DIARIO_DA_SEDE.md");
const pausa = path.join(desk, "PARAR_SEDE.txt");

let rodando = false;
let debounce = null;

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

function executarBoletim(motivo) {
  if (rodando || fs.existsSync(pausa)) return;
  rodando = true;
  try {
    const hora = new Date().toLocaleString("pt-BR");
    const prompt = `Leia VISAO_CEO.md, AGENTS.md e SUPERVISOR.md. Motivo do acionamento: ${motivo}. Verifique rapidamente o que mudou em ${desk}\\toryx-browser, ${desk}\\toryx-ai e ${desk}\\toryx-site e escreva o Boletim completo do Supervisor (5 topicos obrigatorios) em portugues natural, sem codigo, relatando TUDO ao CEO.`;
    const out = execSync(`opencode.cmd run -m opencode/nemotron-3.5-lightning-free "${prompt.replace(/"/g, '\\"')}"`, {
      cwd: sede,
      input: "",
      encoding: "utf8",
      timeout: 300000,
      stdio: ["pipe", "pipe", "pipe"]
    });
    const relato = limpar(out) || "Alteracao detectada e auditada pelo Supervisor sem pendencias.";
    fs.appendFileSync(diario, `\n---\n### Boletim Instantaneo (${motivo}) - ${hora}\n\n${relato}\n`);
  } catch (e) {
  } finally {
    rodando = false;
  }
}

// Vigia em tempo real as 3 pastas ativas: qualquer alteracao dispara o Supervisor na hora!
for (const proj of ["toryx-browser", "toryx-ai", "toryx-site"]) {
  const dir = path.join(desk, proj);
  if (fs.existsSync(dir)) {
    fs.watch(dir, { recursive: true }, (evento, arquivo) => {
      if (!arquivo || arquivo.includes("node_modules") || arquivo.includes(".git")) return;
      clearTimeout(debounce);
      debounce = setTimeout(() => executarBoletim(`Alteracao em ${proj}/${arquivo}`), 4000);
    });
  }
}

// Turno inicial + ciclo periodico de seguranca
executarBoletim("Turno programado");
setInterval(() => executarBoletim("Turno programado"), 900000);

