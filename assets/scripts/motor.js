// Função auxiliar: normaliza um texto para comparar habilidades.
const normalizar = (texto) => texto.trim().toLowerCase();

// RF08 — Closure: contador de quantas análises foram feitas na sessão.
function contadorAnalises() {
    let total = 0;
    return () => {
        total = total + 1;
        return total;
    };
}
export const incrementarAnalise = contadorAnalises();

// RF01 — Perfil do candidato (objeto).
export function criarCandidato(nome, areaDeInteresse, habilidades, experienciaAnos) {
    return {
        nome: nome.trim(),
        areaDeInteresse,
        experienciaAnos: Number(experienciaAnos),
        // RF06 (filter): remove itens vazios, ex.: "HTML, , CSS"
        habilidades: habilidades.filter((habilidade) => habilidade.trim() !== "")
    };
}

// RF07 — Classe base Vaga usando this.requisitos.
export class Vaga {
    constructor({id, empresa, cargo, area, requisitos, salario, modalidade, experienciaMinimaAnos}) {
        this.id = id;
        this.empresa = empresa;
        this.cargo = cargo;
        this.area = area;
        this.requisitos = requisitos;
        this.salario = salario;
        this.modalidade = modalidade;
        this.experienciaMinimaAnos = experienciaMinimaAnos ?? 0;
    }

    // RF03 — Compatibilidade: % + habilidades encontradas x faltantes
    calcularCompatibilidade(candidato) {
        const habilidadesCandidato = candidato.habilidades.map(normalizar);

        // RF06 (filter): separa o que o candidato tem e o que falta
        const encontradas = this.requisitos.filter((requisito) =>
            habilidadesCandidato.includes(normalizar(requisito))
        );

        const faltantes = this.requisitos.filter((requisito) =>
            !habilidadesCandidato.includes(normalizar(requisito))
        );

        const percentual = this.requisitos.length === 0
            ? 0
            : Math.floor((encontradas.length / this.requisitos.length) * 100);

        return {
            vaga: this,
            percentual,
            classificacao: classificarCompatibilidade(percentual),
            encontradas,
            faltantes,
            atendeExperiencia: candidato.experienciaAnos >= this.experienciaMinimaAnos
        };
    }

    // Rótulo exibido no card
    obterRotulo() {
        return `${this.cargo} - ${this.empresa}`;
    }
}

// RF07 — Herança: VagaFrontEnd "é uma" Vaga.
export class VagaFrontEnd extends Vaga {
    constructor(dados) {
        super(dados);
        this.senioridade = dados.senioridade ?? "Júnior";
    }

    // Sobrescrita: reaproveita o rótulo do pai (super) e acrescenta a senioridade
    obterRotulo() {
        return `[${this.senioridade}] ${super.obterRotulo()}`;
    }
}

// Converter o JSON em objetos de classe
export function criarVagas(listaDeDados) {
    // RF06 (map): transforma cada dado em objeto da classe
    return listaDeDados.map((dados) =>
        dados.area === "Front-end" ? new VagaFrontEnd(dados) : new Vaga(dados)
    );
}

// RF04 — Classificação com switch (Alta 80–100 · Média 50–79 · Baixa 0–49)
export function classificarCompatibilidade(percentual) {
    switch (true) {
        case percentual >= 80:
            return "Alta";
        case percentual >= 50:
            return "Média";
        default:
            return "Baixa";
    }
}

// RF05 — Melhor vaga.
// RF06 (reduce): guarda a melhor vaga até o momento.
// RF01 — Desempate pelo tempo de experiência: se duas vagas têm o
// mesmo %, ganha a vaga cuja experiência mínima o candidato atende.
export function encontrarMelhorVaga(resultados) {
    if (resultados.length === 0) {
        return null;
    }
    return resultados.reduce((melhor, atual) => {
        if (atual.percentual !== melhor.percentual) {
            return atual.percentual > melhor.percentual ? atual : melhor;
        }
        // Empate: prefere a vaga em que o candidato atende a experiência
        return atual.atendeExperiencia && !melhor.atendeExperiencia ? atual : melhor;
    }, resultados[0]);
}

// RF05 — Recomendação de estudo.
export function gerarRecomendacaoEstudo(resultados, melhor) {
    if (!melhor) {
        return "Nenhuma vaga para analisar.";
    }

    // RF06 (every): o candidato atende todos os requisitos da melhor vaga?
    const atendeTudo = melhor.vaga.requisitos.every((requisito) =>
        melhor.encontradas.includes(requisito)
    );
    if (atendeTudo) {
        return "Parabéns! Você possui todas as habilidades da vaga mais compatível.";
    }

    // Objeto { "React": 3, "Git": 2, ... } — chave = habilidade, valor = vezes que faltou
    const contagem = {};
    for (const resultado of resultados) {
        for (const habilidade of resultado.faltantes) {
            contagem[habilidade] = (contagem[habilidade] ?? 0) + 1;
        }
    }

    // Aqui ordena da que mais faltou para a que menos faltou e pega as 3 primeiras
    const maisPedidas = Object.keys(contagem)
        .sort((a, b) => contagem[b] - contagem[a])
        .slice(0, 3);

    return `Para a vaga "${melhor.vaga.obterRotulo()}", estude primeiro: ${melhor.faltantes.join(", ")}. ` +
        `No mercado em geral, as habilidades que mais te faltam são: ${maisPedidas.join(", ")}.`;
}

// RF08 — Callback: analisa todas as vagas e, ao terminar,
export function analisarVagas(candidato, vagas, aoFinalizar) {
    const numeroAnalise = incrementarAnalise();

    // RF06 (map): cada vaga calcula a própria compatibilidade (this.requisitos)
    const resultados = vagas.map((vaga) => vaga.calcularCompatibilidade(candidato));

    const melhor = encontrarMelhorVaga(resultados);
    const recomendacao = gerarRecomendacaoEstudo(resultados, melhor);

    aoFinalizar({ resultados, melhor, recomendacao, numeroAnalise });
}
