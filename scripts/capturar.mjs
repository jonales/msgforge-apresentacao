// Gera os prints de apresentação do Manager da Msgforge a partir de uma aplicação rodando.
//
// Uso: MSGFORGE_KEY=<chave global> node scripts/capturar.mjs
//   MSGFORGE_URL        endereço da aplicação (padrão http://localhost:8080)
//   MSGFORGE_INSTANCIA  instância do WhatsApp usada nas telas do painel (padrão: a primeira do WhatsApp Web)
//
// Privacidade: as fotos de perfil viram as iniciais, os telefones ficam só com os 4 últimos dígitos, e as
// telas com conversas reais (Mensagens) e com IPs e e-mails de acesso (Auditoria) ficam de fora.

import { chromium } from 'playwright';
import { mkdir, readdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = path.join(RAIZ, 'prints');
const BASE = (process.env.MSGFORGE_URL || 'http://localhost:8080').replace(/\/$/, '');
const CHAVE = process.env.MSGFORGE_KEY;
const log = (...m) => console.log(new Date().toLocaleTimeString('pt-BR'), '·', ...m);

if (!CHAVE) throw new Error('Defina MSGFORGE_KEY com a chave global da aplicação.');

async function entrar(context) {
    const page = await context.newPage();
    await page.goto(`${BASE}/manager/login`);
    const alternar = page.locator('summary', { hasText: 'chave' });
    if (await alternar.count()) await alternar.first().click();
    await page.fill('#apikey', CHAVE);
    await page.press('#apikey', 'Enter');
    await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 30000 });
    return page;
}

// Tira dados pessoais da tela antes do print
async function anonimizar(page) {
    await page.evaluate(() => {
        document.querySelectorAll('.avatar img').forEach((img) => img.remove());
        const telefone = /\+?55[\s\d()-]{10,16}\d/g;
        const mascarar = (t) => t.replace(telefone, (m) => m.replace(/\d(?=(?:\D*\d){4})/g, (d, i) => (i < 3 ? d : '•')));
        const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = andar.nextNode(); n; n = andar.nextNode()) {
            if (telefone.test(n.nodeValue)) n.nodeValue = mascarar(n.nodeValue);
            telefone.lastIndex = 0;
        }
        document.querySelectorAll('input').forEach((i) => { if (telefone.test(i.value)) i.value = mascarar(i.value); telefone.lastIndex = 0; });
    });
}

async function print(page, nome, rota, { cheia = false, antes } = {}) {
    if (rota) await page.goto(BASE + rota, { waitUntil: 'networkidle', timeout: 30000 });
    if (antes) await antes(page);
    await page.waitForTimeout(400);
    await anonimizar(page);
    await page.screenshot({ path: path.join(SAIDA, `${nome}.png`), fullPage: cheia });
    log('Print:', `${nome}.png`);
}

async function instanciaPadrao(page) {
    if (process.env.MSGFORGE_INSTANCIA) return process.env.MSGFORGE_INSTANCIA;
    await page.goto(`${BASE}/manager`);
    const linha = page.locator('tr:has(.tag-whatsapp) a[href*="/manager/instances/"]').first();
    const href = await linha.getAttribute('href');
    return decodeURIComponent(href.split('/manager/instances/')[1].split(/[/?#]/)[0]);
}

async function main() {
    await mkdir(SAIDA, { recursive: true });
    for (const f of await readdir(SAIDA)) if (f.endsWith('.png')) await unlink(path.join(SAIDA, f));

    const browser = await chromium.launch();
    try {
        // Desktop, tema claro
        const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR', colorScheme: 'light' });
        const login = await ctx.newPage();
        await login.goto(`${BASE}/manager/login`);
        await print(login, '01-login');
        await login.close();

        const p = await entrar(ctx);
        const inst = encodeURIComponent(await instanciaPadrao(p));
        log('Instância do painel:', decodeURIComponent(inst));
        const I = `/manager/instances/${inst}`;

        await print(p, '02-instancias', '/manager');
        await print(p, '03-nova-instancia', '/manager/instances/new');
        await print(p, '04-visao-geral', I);
        await print(p, '05-conexao', `${I}/connection`);
        await print(p, '06-webhook', `${I}/settings/webhook`);
        await print(p, '07-configuracoes-chamadas', `${I}/settings/calls`);
        await print(p, '08-catalogo', '/manager/catalog');
        await print(p, '09-marketplaces', '/manager/marketplaces');
        await print(p, '10-anuncios', '/manager/marketplaces/listings');
        await print(p, '11-perguntas', '/manager/marketplaces/questions');
        await print(p, '12-pos-venda', '/manager/marketplaces/orders');
        await print(p, '13-automacao-ia', '/manager/automation');

        // Agente de IA: configuração e editor visual de fluxo do primeiro agente
        await p.goto(`${BASE}/manager/automation`);
        const fluxo = await p.locator('a[href*="/manager/automation/"][href*="/flow"]').first().getAttribute('href').catch(() => null);
        if (fluxo) {
            await print(p, '14-agente-ia', fluxo.replace('/flow', ''));
            await print(p, '15-fluxo-visual', fluxo, {
                antes: async (pg) => {
                    await pg.setViewportSize({ width: 1440, height: 1180 }); // editor e simulador inteiros
                    await pg.waitForSelector('#flow-zoom-out', { timeout: 10000 });
                    for (let i = 0; i < 4; i++) await pg.click('#flow-zoom-out'); // 60%: o fluxo inteiro cabe
                }
            });
            await p.setViewportSize({ width: 1440, height: 900 });
        } else log('Aviso: nenhum agente de IA; prints 14 e 15 ficam de fora');

        await print(p, '16-usuarios', '/manager/users');
        await print(p, '17-papeis', '/manager/roles');
        await print(p, '18-regras-email', '/manager/server/rules');
        await ctx.close();

        // Tema escuro
        const escuro = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR', colorScheme: 'dark' });
        const e = await entrar(escuro);
        await print(e, '19-escuro-instancias', '/manager');
        await print(e, '20-escuro-perguntas', '/manager/marketplaces/questions');
        await escuro.close();

        // Celular
        const cel = await browser.newContext({
            viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'pt-BR', colorScheme: 'light'
        });
        const c = await entrar(cel);
        await print(c, '21-celular-instancias', '/manager');
        await print(c, '22-celular-visao-geral', I);
        await print(c, '23-celular-catalogo', '/manager/catalog');
        await cel.close();
    } finally {
        await browser.close();
    }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
