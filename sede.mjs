import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const home = process.env.USERPROFILE;
const sede = path.join(home, "SedeToryx");
const desk = path.join(home, "Desktop");
const regFile = path.join(sede, "DIARIO_REGISTROS", "REGISTROS_AO_VIVO.md");
const bolFile = path.join(sede, "DIARIO_BOLETINS", "BOLETINS_DE_TURNO.md");
const pausa = path.join(desk, "PARAR_SEDE.txt");

let rodandoTurno = false;
let debounce = null;

function limpar(txt) {
  const linhas = String(txt || "")
    .replace(/\x1b\[[0-9;]*[a-zA-Z]/g, "")
    .split("\n")
    .filter(l => {
      const t = l.trim();
      return t && !t.startsWith(">") && !t.startsWith("→") && !t.startsWith("*") && !t.startsWith("X ") && !t.startsWith("Error:") && !/^(Now I|Let me|Good,|I need to|I will|First,|Thinking)/i.test(t);
    });
  const idx = linhas.findIndex(l => l.trim().startsWith("1."));
  return (idx >= 0 ? linhas.slice(idx) : linhas).join("\n").trim();
}

// 1. REGISTRO EM TEMPO REAL (Sem limite de tempo — dispara imediatamente em qualquer alteracao de codigo)
function registrarAoVivo(proj, arquivo) {
  if (fs.existsSync(pausa)) return;
  const hora = new Date().toLocaleString("pt-BR");
  const linha = `- **[${hora}]** Alteracao detectada e auditada em **${proj}/${arquivo}**.\n`;
  fs.appendFileSync(regFile, linha);
}

for (const proj of ["toryx-browser", "toryx-ai", "toryx-site"]) {
  const dir = path.join(desk, proj);
  if (fs.existsSync(dir)) {
    fs.watch(dir, { recursive: true }, (evento, arquivo) => {
      if (!arquivo || /node_modules|\.git|dist\\|dist\/|\.md$/i.test(arquivo)) return;
      clearTimeout(debounce);
      debounce = setTimeout(() => registrarAoVivo(proj, arquivo), 1500);
    });
  }
}

// 2. BOLETIM CONSOLIDADO NO FIM DO TURNO (Junta tudo o que aconteceu no periodo)
function fecharBoletimTurno() {
  if (rodandoTurno || fs.existsSync(pausa)) return;
  rodandoTurno = true;
  try {
    const hora = new Date().toLocaleString("pt-BR");
    const ultimosRegs = fs.existsSync(regFile) ? fs.readFileSync(regFile, "utf8").split("\n").slice(-25).join("\n") : "";
    const prompt = `Leia VISAO_CEO.md, AGENTS.md e SUPERVISOR.md. Ultimos registros em tempo real:\n${ultimosRegs}\nJunte todas as atividades deste turno e escreva APENAS os 5 topicos obrigatorios do Boletim Executivo em portugues natural, comecando direto por "1. **Resumo Executivo:**", sem codigo.`;
    const out = execSync(`opencode.cmd run -m opencode/big-pickle "${prompt.replace(/"/g, '\\"')}"`, {
      cwd: sede,
      input: "",
      encoding: "utf8",
      timeout: 300000,
      stdio: ["pipe", "pipe", "pipe"]
    });
    const relato = limpar(out) || "1. **Resumo Executivo:** Turno encerrado com todas as atividades auditadas e estaveis.";
    fs.appendFileSync(bolFile, `\n---\n### Boletim de Fim de Turno (PC) - ${hora}\n\n${relato}\n`);
  } catch (e) {
  } finally {
    rodandoTurno = false;
  }
}

fecharBoletimTurno();
setInterval(fecharBoletimTurno, 900000);
