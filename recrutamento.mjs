import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const home = process.env.USERPROFILE;
const sede = path.join(home, "SedeToryx");
const desk = path.join(home, "Desktop");
const diario = path.join(sede, "DIARIO_DA_SEDE.md");
const pausa = path.join(desk, "PARAR_SEDE.txt");
const historicoVagas = path.join(sede, "vagas_sugeridas.json");

const candidatos = [
  { cargo: "Especialista em SEO & Crescimento Viral", pasta: "toryx-site", arquivo: "ESPECIALISTA_SEO.md", missao: "Otimizar titulos, meta tags e palavras-chave do Toryx Site e Toryx AI para atrair milhares de usuarios no Google." },
  { cargo: "Designer UI/UX & Animacoes Premium", pasta: "toryx-browser", arquivo: "DESIGNER_UI_UX.md", missao: "Criar micro-animacoes fluidas, efeitos visuais modernos e experiencia premium no Toryx Browser e Toryx AI." },
  { cargo: "Engenheiro de Seguranca & Blindagem Anti-Fraude", pasta: "toryx-ai", arquivo: "ESPECIALISTA_SEGURANCA.md", missao: "Proteger as rotas de pagamento Pix, contas Fundador VIP e tokens da Toryx Labs." },
  { cargo: "Analista de Conversao & Planos Pro", pasta: "toryx-ai", arquivo: "ANALISTA_CONVERSAO_PRO.md", missao: "Melhorar a apresentacao dos planos Toryx Pro (Semanal, Mensal e Anual) para aumentar os lucros." },
  { cargo: "Especialista em Voz & Audio IA", pasta: "toryx-ai", arquivo: "ESPECIALISTA_VOZ_AUDIO.md", missao: "Aperfeicoar o reconhecimento de microfone e a voz natural da Toryx IA no navegador e no app." },
  { cargo: "Engenheiro de Releases & Instaladores Windows", pasta: "toryx-browser", arquivo: "ESPECIALISTA_RELEASES.md", missao: "Garantir que o instalador .exe e o auto-update silencioso do Toryx Browser funcionem sem falhas." },
  { cargo: "Especialista em Suporte & Onboarding de Usuarios", pasta: "toryx-site", arquivo: "ESPECIALISTA_ONBOARDING.md", missao: "Criar guias rapidos e dicas interativas para novos usuarios da Toryx Labs." }
];

let popupAberto = false;

function perguntarNaTela(titulo, mensagem) {
  try {
    const ps = `Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show('${mensagem.replace(/'/g, "''")}', '${titulo.replace(/'/g, "''")}', 'YesNo', 'Question')`;
    const resp = execSync(`powershell -NoProfile -Command "${ps}"`, { encoding: "utf8" }).trim();
    return resp === "Yes";
  } catch (e) {
    return false;
  }
}

function cicloRecrutamento() {
  if (fs.existsSync(pausa) || popupAberto) return;
  let jaSugeridas = [];
  if (fs.existsSync(historicoVagas)) {
    try { jaSugeridas = JSON.parse(fs.readFileSync(historicoVagas, "utf8")); } catch (e) {}
  }

  const proxima = candidatos.find(c => !jaSugeridas.includes(c.cargo));
  if (!proxima) return;

  popupAberto = true;
  jaSugeridas.push(proxima.cargo);
  fs.writeFileSync(historicoVagas, JSON.stringify(jaSugeridas, null, 2));

  const textoPopup = `O Recrutador da Toryx Labs sugere contratar:\n\nCARGO: ${proxima.cargo}\nSETOR: ${proxima.pasta}\nMISSAO: ${proxima.missao}\n\nDeseja AUTORIZAR a entrada deste funcionario agora?`;
  const aprovado = perguntarNaTela("RH Toryx Labs - Autorizacao do CEO", textoPopup);
  const hora = new Date().toLocaleString("pt-BR");

  if (aprovado) {
    const destinoDir = path.join(desk, proxima.pasta);
    if (fs.existsSync(destinoDir)) {
      fs.writeFileSync(path.join(destinoDir, proxima.arquivo), `# ${proxima.cargo} - Toryx Labs\nMissao: ${proxima.missao}\nStatus: Contratado e aprovado pelo CEO Inacio.\n`);
      fs.appendFileSync(path.join(sede, "INVENTARIO_TORYX.txt"), `\n- ${proxima.cargo}: ${path.join(destinoDir, proxima.arquivo)}`);
      fs.appendFileSync(diario, `\n> **[RH & RECRUTAMENTO - ${hora}]:** O CEO **AUTORIZOU** a contratacao de **${proxima.cargo}**! Alocado no setor **${proxima.pasta}**.\n`);
    }
  } else {
    fs.appendFileSync(diario, `\n> **[RH & RECRUTAMENTO - ${hora}]:** Sugestao de contratacao (**${proxima.cargo}**) recusada pelo CEO.\n`);
  }
  popupAberto = false;
}

setInterval(cicloRecrutamento, 60000);
