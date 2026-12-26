// =====================================================================
// main.js — Ponto de entrada (o "maestro" da aplicação) — RF15
// Conecta as 3 camadas: motor (regras) · dados (fetch/localStorage) · ui (tela)
// =====================================================================
import { criarCandidato, criarVagas, analisarVagas } from "./motor.js";
import { buscarVagas, salvarPerfil, carregarPerfil } from "./dados.js";
import { aoEnviarFormulario, preencherFormulario, mostrarStatus, renderizarResultados, mostrarSugestoes } from "./ui.js";

let vagas = [];

// RF13 — Carrega o catálogo tratando os 3 estados: carregando / vazio / erro
async function carregarCatalogo() {
    mostrarStatus("Carregando vagas...", "carregando");
    try {
        const dados = await buscarVagas();
        vagas = criarVagas(dados);

        if (vagas.length === 0) {
            mostrarStatus("Nada encontrado: o catálogo não tem vagas.", "vazio");
            return false;
        }
        mostrarStatus(`${vagas.length} vagas carregadas. Preencha seu perfil para analisar.`);
        return true;
    } catch (erro) {
        mostrarStatus(`Erro: ${erro.message} Recarregue a página para tentar de novo.`, "erro");
        return false;
    }
}

// Usa o callback do motor: quando a análise termina, a ui desenha o resultado
function executarAnalise(candidato) {
    analisarVagas(candidato, vagas, (resultado) => {
        renderizarResultados(resultado, candidato);
    });
}

async function iniciar() {
    const carregou = await carregarCatalogo();

    // RF14 — Se o usuário já usou antes, o perfil volta do localStorage
    const perfilSalvo = carregarPerfil();
    if (perfilSalvo !== null && Array.isArray(perfilSalvo.habilidades)) {
        preencherFormulario(perfilSalvo);
        if (carregou) {
            executarAnalise(perfilSalvo);
        }
    }

    // Botões de sugestão com as habilidades do catálogo
    if (carregou) {
        mostrarSugestoes(vagas);
    }

    // RF10 — Envio do formulário (já validado pela ui)
    aoEnviarFormulario((dados) => {
        if (vagas.length === 0) {
            mostrarStatus("Erro: as vagas não foram carregadas. Recarregue a página.", "erro");
            return;
        }
        const candidato = criarCandidato(dados.nome, dados.area, dados.habilidades, dados.experiencia);
        salvarPerfil(candidato);
        executarAnalise(candidato);
    });
}

iniciar();