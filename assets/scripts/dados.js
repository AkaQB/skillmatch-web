// dados.js — Camada de DADOS do SkillMatch
// O caminho do fetch é relativo à PÁGINA (index.html), não a este arquivo

const URL_VAGAS = "./assets/data/vagas.json";

// RF13 — Busca as vagas com fetch + async/await.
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