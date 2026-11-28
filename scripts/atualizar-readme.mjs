// Atualiza os blocos automáticos do README a partir do repositório da Msgforge.
// Uso: node scripts/atualizar-readme.mjs <caminho do msgforge-api>
//
// Blocos (o resto do README é escrito à mão):
//   <!-- ATUALIZACAO:INICIO --> ... <!-- ATUALIZACAO:FIM -->   data dos prints e commit de origem
//   <!-- NUMEROS:INICIO --> ... <!-- NUMEROS:FIM -->           números do projeto

import { readFile, writeFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const README = path.join(RAIZ, 'README.md');
const PROJETO = path.resolve(process.argv[2] || path.join(RAIZ, '..', 'msgforge-api'));

const git = (...a) => execFileSync('git', ['-C', PROJETO, ...a], { encoding: 'utf8' }).trim();
const quando = (d) => new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'long', timeStyle: 'short' });
const mil = (n) => n.toLocaleString('pt-BR');

async function arquivos(dir, filtro) {
    const lista = await readdir(path.join(PROJETO, dir), { recursive: true }).catch(() => []);
    return lista.filter(filtro);
}

async function linhas(arquivo) {
    const texto = await readFile(path.join(PROJETO, arquivo), 'utf8').catch(() => '');
    return texto.split('\n').filter((l) => l.trim()).length;
}

const hash = git('rev-parse', '--short', 'HEAD');
const dataCommit = git('log', '-1', '--format=%cI');
const msg = git('log', '-1', '--format=%s').replace(/[<>]/g, '');

const java = await arquivos('src/main/java', (f) => f.endsWith('.java'));
let linhasJava = 0;
for (const f of java) linhasJava += await linhas(path.join('src/main/java', f));

const numeros = [
    ['Rotas públicas da API (contrato fixado em teste)', await linhas('src/test/resources/contrato/rotas.txt')],
    ['Telas do Manager', (await arquivos('src/main/resources/templates/manager', (f) => f.endsWith('.html') && !f.includes('/'))).length],
    ['Classes Java', java.length],
    ['Linhas de código Java (sem testes)', linhasJava],
    ['Testes unitários', (await arquivos('src/test/java', (f) => f.endsWith('Test.java'))).length],
    ['Testes de integração', (await arquivos('src/test/java', (f) => f.endsWith('IT.java'))).length],
    ['Decisões de arquitetura (ADRs)', (await arquivos('docs/decisoes', (f) => /^\d{4}-.*\.md$/.test(f))).length],
    ['Migrations do banco', (await arquivos('src/main/resources/db/migration', (f) => f.endsWith('.sql'))).length],
    ['Commits', Number(git('rev-list', '--count', 'HEAD'))]
];

const blocos = {
    ATUALIZACAO: `Prints gerados em **${quando(Date.now())}**, com a Msgforge no commit \`${hash}\` (${quando(dataCommit)}): _${msg}_.`,
    NUMEROS: ['| | |', '|---|--:|', ...numeros.map(([n, v]) => `| ${n} | ${mil(v)} |`)].join('\n')
};

let readme = await readFile(README, 'utf8');
for (const [nome, conteudo] of Object.entries(blocos)) {
    const re = new RegExp(`<!-- ${nome}:INICIO -->[\\s\\S]*?<!-- ${nome}:FIM -->`);
    if (!re.test(readme)) throw new Error(`Marcadores ${nome} não encontrados no README.`);
    readme = readme.replace(re, `<!-- ${nome}:INICIO -->\n${conteudo}\n<!-- ${nome}:FIM -->`);
}
await writeFile(README, readme);
console.log('README atualizado:', hash, msg);
