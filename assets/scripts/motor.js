// Função auxiliar: normaliza um texto para comparar habilidades.
const normalizar = (texto) => String(texto).trim().toLowerCase();

// RF08 — Closure: contador de quantas análises foram feitas na sessão.
function contadorAnalises() {
    let total = 0;
    return () => {
        total += 1;
        return total;
    };
}
export const incrementarAnalise = contadorAnalises();

// RF01 — Perfil do candidato (objeto).
export function criarCandidato(nome, areaDeInteresse, habilidades, experienciaAnos) {
    return {
        nome: String(nome).trim(),
        areaDeInteresse,
        experienciaAnos: Number(experienciaAnos),
        // RF06 (filter): remove itens vazios, ex.: "HTML, , CSS"
        habilidades: habilidades.filter((habilidade) => String(habilidade).trim() !== "")
    };
}

export const criarCandiadto = criarCandidato;

export function classificarCompatibilidade(percentual) {
    if (percentual >= 80) return "Alta";
    if (percentual >= 50) return "Média";
    return "Baixa";
}

// RF07 — Classe base Vaga usando this.requisitos.
export class Vaga {
    constructor({ id, empresa, cargo, area, requisitos = [], salario, modalidade, experienciaMinimaAnos }) {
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

        const percentual = this.requisitos.length
            ? Math.floor((encontradas.length / this.requisitos.length) * 100)
            : 0;

        return {
            vaga: this,
            percentual,
            classificacao: classificarCompatibilidade(percentual),
            encontradas,
            faltantes,
            atendExperiencia: candidato.experienciaAnos >= this.experienciaMinimaAnos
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
}