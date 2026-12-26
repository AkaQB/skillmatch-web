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

// ---------- 3. Mensagens de estado (RF13) ----------
export function mostrarStatus(mensagem, tipo) {
    areaStatus.textContent = mensagem;
    areaStatus.className = "status";
    if (tipo) {
        areaStatus.classList.add(`status--${tipo}`);
    }
}

// ---------- 4. Cards de vaga (RF11) ----------
const classesDaEtiqueta = { Alta: "alta", "Média": "media", Baixa: "baixa" };

function formatarSalario(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function criarListaHabilidades(titulo, habilidades, classe) {
    const bloco = criarElemento("div");
    bloco.append(criarElemento("p", "card-vaga__info", titulo));

    const lista = criarElemento("ul", "lista-habilidades");
    if (habilidades.length === 0) {
        lista.append(criarElemento("li", "habilidade", "nenhuma"));
    }
    habilidades.forEach((habilidade) => {
        lista.append(criarElemento("li", `habilidade ${classe}`, habilidade));
    });
    bloco.append(lista);
    return bloco;
}

function criarCard(resultado) {
    const { vaga, percentual, classificacao, encontradas, faltantes, atendeExperiencia } = resultado;

    const card = criarElemento("article", "card-vaga");
    card.append(criarElemento("h3", "", vaga.obterRotulo()));
    card.append(criarElemento("p", "card-vaga__info",
        `${vaga.empresa} · ${vaga.modalidade} · ${formatarSalario(vaga.salario)}`));

    const etiqueta = criarElemento("span", "etiqueta", `${classificacao} · ${percentual}%`);
    etiqueta.classList.add(`etiqueta--${classesDaEtiqueta[classificacao]}`);
    card.append(etiqueta);

    const barra = criarElemento("div", "barra");
    barra.setAttribute("aria-hidden", "true");
    const preenchimento = criarElemento("div", "barra__preenchimento");
    preenchimento.style.width = `${percentual}%`;
    barra.append(preenchimento);
    card.append(barra);

    card.append(criarListaHabilidades("Habilidades encontradas:", encontradas, "habilidade--ok"));
    card.append(criarListaHabilidades("Habilidades faltantes:", faltantes, "habilidade--falta"));

    if (!atendeExperiencia) {
        card.append(criarElemento("p", "card-vaga__info",
            `Exige ${vaga.experienciaMinimaAnos} ano(s) de experiência.`));
    }
    return card;
}

// ---------- 5. Destaque da melhor vaga + renderização completa ----------
function mostrarMelhorVaga(melhor, recomendacao, numeroAnalise, candidato) {
    areaMelhorVaga.replaceChildren();
    areaMelhorVaga.append(criarElemento("h3", "", "⭐ Vaga mais compatível"));
    areaMelhorVaga.append(criarElemento("p", "",
        `${melhor.vaga.obterRotulo()} — ${melhor.percentual}% (${melhor.classificacao})`));
    areaMelhorVaga.append(criarElemento("p", "", recomendacao));
    areaMelhorVaga.append(criarElemento("p", "card-vaga__info",
        `Análise nº ${numeroAnalise} · ${candidato.nome} · ${candidato.experienciaAnos} ano(s) de experiência`));
    areaMelhorVaga.hidden = false;
}

export function renderizarResultados({ resultados, melhor, recomendacao, numeroAnalise }, candidato) {
    listaVagas.replaceChildren();

    if (resultados.length === 0) {
        areaMelhorVaga.hidden = true;
        mostrarStatus("Nada encontrado: nenhuma vaga para analisar.", "vazio");
        return;
    }

    mostrarMelhorVaga(melhor, recomendacao, numeroAnalise, candidato);

    // Ordena do mais compatível para o menos compatível (cópia com [...])
    const ordenados = [...resultados].sort((a, b) => b.percentual - a.percentual);
    ordenados.forEach((resultado) => listaVagas.append(criarCard(resultado)));

    mostrarStatus(`${resultados.length} vagas analisadas para ${candidato.nome}.`);
}

// ---------- 6. Sugestões de habilidades (botões clicáveis) ----------
const areaSugestoes = document.querySelector("#sugestoes");

// Lê o campo e devolve só as habilidades preenchidas, sem espaços
function habilidadesDigitadas() {
    return campoHabilidades.value
        .split(",")
        .map((habilidade) => habilidade.trim())
        .filter((habilidade) => habilidade !== "");
}

// Marca (aria-pressed) os botões das habilidades que já estão no campo
function atualizarSugestoes() {
    const digitadas = habilidadesDigitadas().map((h) => h.toLowerCase());
    areaSugestoes.querySelectorAll(".sugestao").forEach((botao) => {
        const selecionada = digitadas.includes(botao.textContent.toLowerCase());
        botao.setAttribute("aria-pressed", String(selecionada));
    });
}

// Clique no botão: adiciona a habilidade se não tiver, remove se já tiver
function alternarHabilidade(habilidade) {
    const atuais = habilidadesDigitadas();
    const jaTem = atuais.some((h) => h.toLowerCase() === habilidade.toLowerCase());

    const novas = jaTem
        ? atuais.filter((h) => h.toLowerCase() !== habilidade.toLowerCase())
        : [...atuais, habilidade];

    campoHabilidades.value = novas.join(", ");
    limparErro(campoHabilidades);
    atualizarSugestoes();
}

// Cria um botão para cada habilidade pedida no catálogo (sem repetir)
export function mostrarSugestoes(vagas) {
    const todas = [];
    vagas.forEach((vaga) => {
        vaga.requisitos.forEach((requisito) => {
            if (!todas.includes(requisito)) {
                todas.push(requisito);
            }
        });
    });
    todas.sort((a, b) => a.localeCompare(b, "pt-BR"));

    areaSugestoes.replaceChildren();
    todas.forEach((habilidade) => {
        const botao = criarElemento("button", "sugestao", habilidade);
        botao.type = "button";
        botao.addEventListener("click", () => alternarHabilidade(habilidade));
        areaSugestoes.append(botao);
    });

    atualizarSugestoes();
    campoHabilidades.addEventListener("input", atualizarSugestoes);
}