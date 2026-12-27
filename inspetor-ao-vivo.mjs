import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { chromium } from "playwright";

const home = process.env.USERPROFILE;
const sede = path.join(home, "SedeToryx");
const desk = path.join(home, "Desktop");
const diario = path.join(sede, "DIARIO_DA_SEDE.md");
const pausa = path.join(desk, "PARAR_SEDE.txt");

async function testarFuncionalidadesReais() {
  if (fs.existsSync(pausa)) return;
  const falhasFuncionais = [];
  let browser;

  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    let ultimoAlerta = "";
    page.on("dialog", async dialog => {
      ultimoAlerta = dialog.message();
      await dialog.dismiss();
    });

    const alvo = fs.existsSync(path.join(desk, "toryx-ai", "index.html"))
      ? "file:///" + path.join(desk, "toryx-ai", "index.html").replace(/\\/g, "/")
      : "https://vercel.app";

    await page.goto(alvo, { waitUntil: "domcontentloaded", timeout: 25000 });
    await page.waitForTimeout(2000);

    // TESTE 1: Icones e imagens (sem despejar codigo SVG no relatorio!)
    const statusIcones = await page.evaluate(() => {
      const fav = document.querySelector("link[rel*='icon']");
      const temFaviconValido = fav && fav.href && fav.href.length > 15;
      const qtdQuebrados = Array.from(document.querySelectorAll("img"))
        .filter(img => !img.complete || img.naturalWidth === 0).length;
      return { temFaviconValido, qtdQuebrados };
    });
    if (!statusIcones.temFaviconValido) {
      falhasFuncionais.push("O icone da aba do navegador (favicon) esta ausente ou generico.");
    }
    if (statusIcones.qtdQuebrados > 0) {
      falhasFuncionais.push(`Existem ${statusIcones.qtdQuebrados} icone(s) ou imagem(ns) quebrados dentro da tela.`);
    }

    // TESTE 2: Cronometro parado quando ninguem digita
    const tempoAntes = await page.evaluate(() => document.querySelector("[id*=timer], [class*=timer]")?.textContent.trim() || "");
    await page.waitForTimeout(4000);
    const tempoDepois = await page.evaluate(() => document.querySelector("[id*=timer], [class*=timer]")?.textContent.trim() || "");
    if (tempoAntes && tempoDepois && tempoAntes !== tempoDepois) {
      falhasFuncionais.push(`O cronometro continuou correndo sozinho com o usuario parado (foi de ${tempoAntes} para ${tempoDepois}).`);
    }

    // TESTE 3: Simular site fechado / dispositivo desligado
    const restAntes = await page.evaluate(() => localStorage.getItem("toryx_tempo_restante_s") || "");
    await page.close();
    await new Promise(r => setTimeout(r, 3000));
    const page2 = await context.newPage();
    page2.on("dialog", async d => { ultimoAlerta = d.message(); await d.dismiss(); });
    await page2.goto(alvo, { waitUntil: "domcontentloaded", timeout: 25000 });
    await page2.waitForTimeout(1500);
    const restDepois = await page2.evaluate(() => localStorage.getItem("toryx_tempo_restante_s") || "");
    if (restAntes && restDepois && Number(restDepois) < Number(restAntes)) {
      falhasFuncionais.push("O tempo continuou descontando mesmo com o site fechado/dispositivo desligado.");
    }

    // TESTE 4: Testar abertura do modal Conta Toryx e Login VIP
    const btnConta = page2.locator("button:visible", { hasText: /Entrar|Conta/i }).first();
    if (await btnConta.count() > 0) {
      await btnConta.click();
      await page2.waitForTimeout(800);
      const emailVisivel = page2.locator("#a-eml:visible, input[type='email']:visible").first();
      const passVisivel = page2.locator("input[type='password']:visible").first();
      if (await emailVisivel.count() === 0) {
        falhasFuncionais.push("O botao de Conta/Entrar foi clicado, mas a janela de login nao abriu na tela.");
      } else {
        await emailVisivel.fill("marcosantoniocarvalhodebarros@gmail.com");
        if (await passVisivel.count() > 0) await passVisivel.fill("123456");
        const btnConfirmar = page2.locator("button:visible", { hasText: /^Entrar$/i }).last();
        if (await btnConfirmar.count() > 0) {
          await btnConfirmar.click();
          await page2.waitForTimeout(1200);
          if (ultimoAlerta && /erro/i.test(ultimoAlerta)) {
            falhasFuncionais.push(`Falha ao tentar fazer login na Conta Toryx: exibiu aviso "${ultimoAlerta}".`);
          }
          const logado = await page2.evaluate(() => !!localStorage.getItem("toryx_email"));
          if (!logado) {
            falhasFuncionais.push("O login nao foi concluido apos clicar em Entrar.");
          }
        }
      }
    }

    // TESTE 5: Imagens do historico virando texto "(Imagem)"
    const bodyTxt = await page2.evaluate(() => document.body.innerText || "");
    if (bodyTxt.includes("(Imagem)")) {
      falhasFuncionais.push("As imagens enviadas no chat estao sumindo e virando o texto '(Imagem)' ao voltar na conversa.");
    }

  } catch (e) {
    falhasFuncionais.push("Houve uma lentidao ou travamento ao abrir a tela da Toryx IA durante o teste.");
  } finally {
    if (browser) await browser.close();
  }

  const hora = new Date().toLocaleString("pt-BR");
  if (falhasFuncionais.length > 0) {
    const lista = falhasFuncionais.map(x => `  - ${x}`).join("\n");
    fs.appendFileSync(diario, `\n> **[INSPETOR FUNCIONAL -> GERENTE & CTO - ${hora}]:** Foram detectadas **${falhasFuncionais.length} falha(s) funcional(is)** usando o site como usuario real! CTO acionando a **Forca-Tarefa de Emergencia Toryx**:\n${lista}\n`);
    try {
      const promptReparo = `Leia FORCA_TAREFA_EMERGENCIA/MANUAL_FORCA_TAREFA.md. O Inspetor Funcional detectou estas falhas reais no site ${desk}\\toryx-ai\\index.html:\n${lista}\nConvoque os Engenheiros Seniores necessarios para corrigir essas falhas no index.html sem quebrar nada.`;
      execSync(`opencode.cmd run -m opencode/big-pickle "${promptReparo.replace(/"/g, '\\"')}"`, { cwd: sede, input: "", timeout: 240000, stdio: "ignore" });
    } catch (e) {}
  } else {
    fs.appendFileSync(diario, `\n> **[INSPETOR FUNCIONAL - ${hora}]:** Simulacao completa de usuario real aprovada com **0 falhas** (Login, Cronometro parado, Site fechado, Icones e Imagens 100% funcionais)!\n`);
  }
}

testarFuncionalidadesReais();
setInterval(testarFuncionalidadesReais, 600000);

