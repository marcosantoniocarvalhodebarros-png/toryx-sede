import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const home = process.env.USERPROFILE;
const sede = path.join(home, "SedeToryx");
const desk = path.join(home, "Desktop");
const diario = path.join(sede, "DIARIO_DA_SEDE.md");
const pausa = path.join(desk, "PARAR_SEDE.txt");

function sincronizarProjeto(nome) {
  const dir = path.join(desk, nome);
  if (!fs.existsSync(path.join(dir, ".git"))) return;
  try {
    const status = execSync("git status --porcelain", { cwd: dir, encoding: "utf8" }).trim();
    if (!status) return;
    execSync("git add .", { cwd: dir, stdio: "ignore" });
    execSync(`git commit -m "Atualizacao automatica da equipe Toryx Labs"`, { cwd: dir, stdio: "ignore" });
    execSync("git pull -X theirs origin main --no-edit", { cwd: dir, stdio: "ignore" });
    execSync("git push origin main", { cwd: dir, stdio: "ignore" });
    const hora = new Date().toLocaleString("pt-BR");
    fs.appendFileSync(diario, `\n> **[DEPLOY GITHUB - ${hora}]:** Alteracoes de **${nome}** enviadas automaticamente para o GitHub!\n`);
  } catch (e) {}
}

function rodarDeployGeral() {
  if (fs.existsSync(pausa)) return;
  for (const proj of ["toryx-browser", "toryx-ai", "toryx-site"]) {
    sincronizarProjeto(proj);
  }
}

rodarDeployGeral();
setInterval(rodarDeployGeral, 300000);
