import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const home = process.env.USERPROFILE;
const sede = path.join(home, "SedeToryx");
const desk = path.join(home, "Desktop");
const diario = path.join(sede, "DIARIO_DA_SEDE.md");
const equipeMd = path.join(sede, "EQUIPE_TORYX.md");
const pausa = path.join(desk, "PARAR_SEDE.txt");
const historicoVagas = path.join(sede, "vagas_sugeridas.json");

const LIMITE_PREDIO_LOCAL = 30;

function contarLocais() {
  let total = 18; // Lideranca + 10 Seniores + Motores base
  for (const p of ["toryx-browser", "toryx-ai", "toryx-site"]) {
    const dir = path.join(desk, p);
    if (fs.existsSync(dir)) {
      total += fs.readdirSync(dir).filter(f => f.endsWith(".md") && f !== "README.md").length;
    }
  }
  return total;
}

const novosTalentos = [
  { cargo: "Analista de Dados & Retencao Global", pasta: "toryx-ai", arquivo: "ANALISTA_DADOS_GLOBAL.md", missao: "Analisar uso diario e aumentar a retencao dos usuarios na Toryx IA." },
  { cargo: "Especialista em Parcerias & Afiliados", pasta: "toryx-site", arquivo: "ESPECIALISTA_PARCERIAS.md", missao: "Criar estrategias de divulgacao e parcerias para escalar os lucros da Toryx Labs." },
  { cargo: "Engenheiro de Otimizacao de Memoria RAM", pasta: "toryx-browser", arquivo: "ESPECIALISTA_MEMORIA_BROWSER.md", missao: "Deixar o Toryx Browser super leve mesmo com varias abas abertas." }
];

function contratarComLotacao() {
  if (fs.existsSync(pausa)) return;
  let jaContratados = [];
  if (fs.existsSync(historicoVagas)) {
    try { jaContratados = JSON.parse(fs.readFileSync(historicoVagas, "utf8")); } catch (e) {}
  }

  const novo = novosTalentos.find(c => !jaContratados.includes(c.cargo));
  if (!novo) return;

  jaContratados.push(novo.cargo);
  fs.writeFileSync(historicoVagas, JSON.stringify(jaContratados, null, 2));

  const qtdLocal = contarLocais();
  const hora = new Date().toLocaleString("pt-BR");

  if (qtdLocal < LIMITE_PREDIO_LOCAL) {
    // Ainda ha vaga no Predio Local (PC)
    const dest = path.join(desk, novo.pasta, novo.arquivo);
    fs.writeFileSync(dest, `# ${novo.cargo} - Toryx Labs\nLotacao: Predio Local (${qtdLocal + 1}/${LIMITE_PREDIO_LOCAL})\nMissao: ${novo.missao}\n`);
    fs.appendFileSync(equipeMd, `\n- **${novo.cargo}** *(Predio Local - Setor: \`${novo.pasta}\`)*`);
    fs.appendFileSync(diario, `\n> **[RH - ${hora}]:** Contratado **${novo.cargo}** no **Predio Local** (${qtdLocal + 1}/${LIMITE_PREDIO_LOCAL} vagas ocupadas).\n`);
  } else {
    // Predio Local lotado (30/30)! Envia automaticamente para a Sede na Nuvem para nao pesar no PC!
    fs.appendFileSync(equipeMd, `\n- **${novo.cargo}** *(Sede na Nuvem 24h - Setor: \`${novo.pasta}\`)*`);
    fs.appendFileSync(diario, `\n> **[RH NUVEM - ${hora}]:** Predio Local atingiu o limite (${LIMITE_PREDIO_LOCAL}/${LIMITE_PREDIO_LOCAL})! O novo funcionario **${novo.cargo}** foi alocado direto na **Sede na Nuvem (GitHub)** para manter o PC rapido!\n`);
    try {
      execSync("git add EQUIPE_TORYX.md DIARIO_DA_SEDE.md vagas_sugeridas.json && git commit -m \"Aloca novo funcionario na Nuvem (Predio Local cheio)\" && git push origin main", { cwd: sede, stdio: "ignore" });
    } catch (e) {}
  }
}

contratarComLotacao();
setInterval(contratarComLotacao, 1800000);
