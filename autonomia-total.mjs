import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const home = process.env.USERPROFILE;
const sede = path.join(home, "SedeToryx");
const desk = path.join(home, "Desktop");
const diario = path.join(sede, "DIARIO_DA_SEDE.md");
const pausa = path.join(desk, "PARAR_SEDE.txt");

function cicloAutonomoReal() {
  if (fs.existsSync(pausa)) return;
  try {
    // 1. Roda o Inspetor Funcional real no site
    execSync(`node "${path.join(sede, "inspetor-ao-vivo.mjs")}"`, { cwd: sede, timeout: 60000, stdio: "ignore" });
    // 2. Valida sintaxe de todos os scripts principais
    for (const f of ["toryx-ai/api/pix.js", "toryx-browser/main.js"]) {
      const full = path.join(desk, f);
      if (fs.existsSync(full)) execSync(`node --check "${full}"`, { stdio: "ignore" });
    }
    // 3. Sincroniza qualquer correcao feita pela Forca-Tarefa direto com o GitHub/Vercel
    execSync(`node "${path.join(sede, "deploy-github.mjs")}"`, { cwd: sede, timeout: 30000, stdio: "ignore" });
  } catch (e) {}
}

setInterval(cicloAutonomoReal, 300000);
