// =====================================================================
// ui.js — Camada de TELA do SkillMatch
// Lê o formulário, valida, mostra mensagens e desenha os cards.
// Aqui NÃO existe fetch nem regra de negócio. (ui = tela)
// =====================================================================

// ---------- 1. Elementos da página (capturados uma única vez) ----------
const formulario = document.querySelector("#form-perfil");
const campoNome = document.querySelector("#nome");
const campoArea = document.querySelector("#area");
const campoHabilidades = document.querySelector("#habilidades");
const campoExperiencia = document.querySelector("#experiencia");
const areaStatus = document.querySelector("#status");
const areaMelhorVaga = document.querySelector("#melhor-vaga");
const listaVagas = document.querySelector("#lista-vagas");

// Função auxiliar: cria um elemento com classe e texto em uma linha
function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) {
        elemento.className = classe;
    }
    if (texto) {
        elemento.textContent = texto;
    }
    return elemento;
}

// ---------- 2. Formulário: ler, preencher e validar (RF10) ----------
export function lerFormulario() {
    return {
        nome: campoNome.value,
        area: campoArea.value,
        // "HTML, CSS, Git" -> ["HTML", " CSS", " Git"]
        habilidades: campoHabilidades.value.split(","),
        experiencia: campoExperiencia.value
    };
}

// Preenche o formulário com o perfil salvo no localStorage (RF14)
export function preencherFormulario(perfil) {
    campoNome.value = perfil.nome;
    campoArea.value = perfil.areaDeInteresse;
    campoHabilidades.value = perfil.habilidades.join(", ");
    campoExperiencia.value = perfil.experienciaAnos;
}

function mostrarErro(campo, mensagem) {
    document.querySelector(`#erro-${campo.id}`).textContent = mensagem;
    campo.closest(".campo").classList.add("campo--invalido");
    campo.setAttribute("aria-invalid", "true");
}

function limparErro(campo) {
    const erro = document.querySelector(`#erro-${campo.id}`);
    if (erro) {
        erro.textContent = "";
        campo.closest(".campo").classList.remove("campo--invalido");
        campo.removeAttribute("aria-invalid");
    }
}

export function validarFormulario(dados) {
    const camposComErro = [];

    [campoNome, campoArea, campoHabilidades, campoExperiencia].forEach(limparErro);

    if (dados.nome.trim().length < 3) {
        mostrarErro(campoNome, "Informe seu nome (mínimo 3 letras).");
        camposComErro.push(campoNome);
    }

    if (dados.area === "") {
        mostrarErro(campoArea, "Selecione uma área de interesse.");
        camposComErro.push(campoArea);
    }

    const habilidadesValidas = dados.habilidades.filter((h) => h.trim() !== "");
    if (habilidadesValidas.length === 0) {
        mostrarErro(campoHabilidades, "Informe pelo menos uma habilidade.");
        camposComErro.push(campoHabilidades);
    }

    const anos = Number(dados.experiencia);
    if (dados.experiencia === "" || anos < 0 || anos > 50) {
        mostrarErro(campoExperiencia, "Informe um tempo de experiência entre 0 e 50 anos.");
        camposComErro.push(campoExperiencia);
    }

    // Leva o foco para o primeiro campo com erro (acessibilidade)
    if (camposComErro.length > 0) {
        camposComErro[0].focus();
        return false;
    }
    return true;
}

// RF10 — Captura o envio, impede o reload e só chama o callback se for válido
export function aoEnviarFormulario(callback) {
    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const dados = lerFormulario();
        if (validarFormulario(dados)) {
            callback(dados);
        }
    });

    // Apaga o erro do campo assim que o usuário volta a digitar
    formulario.addEventListener("input", (evento) => limparErro(evento.target));
}