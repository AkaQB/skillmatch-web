// =====================================================================
// dados.js — Camada de DADOS do SkillMatch
// Busca as vagas (fetch) e guarda o perfil (localStorage).
// Aqui NÃO existe DOM nem regra de negócio. (dados = dados/persistência)
// =====================================================================

// O caminho do fetch é relativo à PÁGINA (index.html), não a este arquivo
const URL_VAGAS = "./assets/dados/vagas.json";

// ---------------------------------------------------------------------
// RF13 — Busca as vagas com fetch + async/await.
// Se a rede falhar ou o arquivo não existir, LANÇA um erro.
// Quem chamar esta função (main.js) trata o erro com try/catch
// e mostra os 3 estados: carregando / vazio / erro.
// ---------------------------------------------------------------------
export async function buscarVagas() {
    const resposta = await fetch(URL_VAGAS);

    // response.ok é true quando o status HTTP está entre 200 e 299
    if (!resposta.ok) {
        throw new Error(`Não foi possível carregar as vagas (erro ${resposta.status}).`);
    }

    const dados = await resposta.json();

    // Garante que o JSON é uma lista (array)
    if (!Array.isArray(dados)) {
        throw new Error("O catálogo de vagas está em um formato inválido.");
    }

    return dados;
}

// ---------------------------------------------------------------------
// RF14 — Persistência com localStorage.
// O localStorage só guarda TEXTO, por isso usamos JSON.stringify/parse.
// Segurança: guardamos só o perfil público — NUNCA senha, token ou CPF.
// ---------------------------------------------------------------------
const CHAVE_PERFIL = "skillmatch-perfil";

export function salvarPerfil(perfil) {
    // Objeto -> texto JSON
    const texto = JSON.stringify(perfil);
    localStorage.setItem(CHAVE_PERFIL, texto);
}

export function carregarPerfil() {
    const texto = localStorage.getItem(CHAVE_PERFIL);

    // Primeira visita: ainda não existe nada salvo -> getItem devolve null
    if (texto === null) {
        return null;
    }

    try {
        // Texto JSON -> objeto
        return JSON.parse(texto);
    } catch (erro) {
        // Se o texto salvo estiver corrompido, apaga e começa do zero
        localStorage.removeItem(CHAVE_PERFIL);
        return null;
    }
}