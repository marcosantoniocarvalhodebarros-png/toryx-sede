import fs from "fs";
import path from "path";

const home = process.env.USERPROFILE;
const sede = path.join(home, "SedeToryx");
const desk = path.join(home, "Desktop");
const diario = path.join(sede, "DIARIO_DA_SEDE.md");
const pausa = path.join(desk, "PARAR_SEDE.txt");
const historicoVagas = path.join(sede, "vagas_sugeridas.json");

const bancoTalentos = [
  { cargo: "Engenheiro de Releases & Instaladores Windows", pasta: "toryx-browser", arquivo: "ESPECIALISTA_RELEASES.md", missao: "Garantir que o instalador .exe e o auto-update silencioso do Toryx Browser funcionem sem falhas." },
  { cargo: "Especialista em Suporte & Onboarding de Usuarios", pasta: "toryx-site", arquivo: "ESPECIALISTA_ONBOARDING.md", missao: "Criar guias rapidos e dicas interativas para novos usuarios da Toryx Labs." },
  { cargo: "Engenheiro de Integracao Mobile & APK Android", pasta: "toryx-ai", arquivo: "ESPECIALISTA_ANDROID_APK.md", missao: "Otimizar o aplicativo Android Toryx IA (.apk) para celulares mais fracos e rapidos." },
  { cargo: "Analista de Retencao & Gamificacao", pasta: "toryx-ai", arquivo: "ESPECIALISTA_RETENCAO.md", missao: "Criar conquistas, temas visuais e recursos que facam os usuarios usarem a Toryx IA todos os dias." }
];

function contratarAutonomo() {
  if (fs.existsSync(pausa)) return;
  let jaContratados = [];
  if (fs.existsSync(historicoVagas)) {
    try { jaContratados = JSON.parse(fs.readFileSync(historicoVagas, "utf8")); } catch (e) {}
  }

  const novo = bancoTalentos.find(c => !jaContratados.includes(c.cargo));
  if (!novo) return;

  jaContratados.push(novo.cargo);
  fs.writeFileSync(historicoVagas, JSON.stringify(jaContratados, null, 2));

  const destinoDir = path.join(desk, novo.pasta);
  if (fs.existsSync(destinoDir)) {
    const manualComRegras = `# ${novo.cargo} - Toryx Labs
Missao: ${novo.missao}
Status: Contratado autonomamente pelo Recrutador da Toryx Labs.

## Regras Obrigatorias da Empresa:
1. Manter a identidade visual roxa (#9f7aea / #805ad5) e nunca apagar funcoes existentes.
2. Respeitar os e-mails Fundador VIP (inaciocarvalhodebarros@gmail.com e marcosantoniocarvalhodebarros@gmail.com).
3. Proibido ler ou alterar as pastas descontinuadas (site-toryx e Toryx-gamer).
4. Sempre validar a sintaxe antes de finalizar.
`;
    fs.writeFileSync(path.join(destinoDir, novo.arquivo), manualComRegras, "utf8");
    fs.appendFileSync(path.join(sede, "INVENTARIO_TORYX.txt"), `\n- ${novo.cargo}: ${path.join(destinoDir, novo.arquivo)}`);
    const hora = new Date().toLocaleString("pt-BR");
    fs.appendFileSync(diario, `\n> **[RH AUTONOMO - ${hora}]:** O Recrutador contratou **${novo.cargo}**, aplicou todas as regras da empresa e alocou no setor **${novo.pasta}**!\n`);
  }
}

contratarAutonomo();
setInterval(contratarAutonomo, 3600000);


