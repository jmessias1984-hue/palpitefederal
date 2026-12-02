const GRUPOS_BICHO = [
    "Avestruz", "Águia", "Burro", "Borboleta", "Cachorro",
    "Cabra", "Carneiro", "Camelo", "Cobra", "Coelho",
    "Cavalo", "Elefante", "Galo", "Gato", "Jacaré",
    "Leão", "Macaco", "Porco", "Pavão", "Peru",
    "Touro", "Tigre", "Urso", "Veado", "Vaca"
];

// Bases atualizadas com os resultados reais de hoje (02/12/2026)
const BASES_LOTERIAS = {
    federal: {
        nome: "Loteria Federal",
        descricao: "Base: Concursos 6121 (29/11) e 6120 (25/11) - 1º ao 5º prêmio",
        digitos: 6,
        numeros: [12204, 81140, 2659, 1341, 53775, 81944, 41393, 22506, 62946, 36546],
        horarios: [{ hora: 20, min: 0, label: "Concurso 6122 (Hoje, 20:00)" }]
    },
    rj: {
        nome: "Rio de Janeiro (RJ)",
        descricao: "Base: Extrações PTM 11h20 e PPT 09h20 de hoje (02/12/2026) - 1º ao 5º",
        digitos: 4,
        numeros: [9217, 2360, 1684, 983, 558, 2084, 8555, 5408, 9938, 8846],
        horarios: [
            { hora: 9, min: 20, label: "PPT - 09:20" },
            { hora: 11, min: 20, label: "PTM - 11:20" },
            { hora: 14, min: 20, label: "PT - 14:20" },
            { hora: 16, min: 20, label: "PTV - 16:20" },
            { hora: 18, min: 20, label: "PTN - 18:20" },
            { hora: 21, min: 20, label: "Coruja - 21:20" }
        ]
    },
    abaese: {
        nome: "ABAESE (Sergipe)",
        descricao: "Base: Extrações Paratodos 13h e 10h de hoje (02/12/2026) - 1º ao 5º",
        digitos: 4,
        numeros: [9082, 8662, 259, 8689, 522, 4555, 9634, 5300, 3183, 5575],
        horarios: [
            { hora: 10, min: 0, label: "Paratodos - 10:00" },
            { hora: 13, min: 0, label: "Paratodos - 13:00" },
            { hora: 16, min: 0, label: "Paratodos - 16:00" },
            { hora: 19, min: 0, label: "Paratodos - 19:00" }
        ]
    },
    nacional: {
        nome: "Loteria Nacional",
        descricao: "Base: Extrações LN 12h e 10h de hoje (02/12/2026) - 1º ao 5º",
        digitos: 4,
        numeros: [8799, 2071, 3016, 6483, 8551, 869, 4126, 7314, 6136, 354],
        horarios: [
            { hora: 2, min: 0, label: "LN - 02:00" },
            { hora: 8, min: 0, label: "LN - 08:00" },
            { hora: 10, min: 0, label: "LN - 10:00" },
            { hora: 12, min: 0, label: "LN - 12:00" },
            { hora: 15, min: 0, label: "LN - 15:00" },
            { hora: 17, min: 0, label: "LN - 17:00" },
            { hora: 21, min: 0, label: "LN - 21:00" },
            { hora: 23, min: 0, label: "LN - 23:00" }
        ]
    }
};

const loteriaSelect = document.getElementById('loteriaSelect');
const proximoHorarioEl = document.getElementById('proximoHorario');
const bilhetesInput = document.getElementById('bilhetesInput');
const fonteInfo = document.getElementById('fonteInfo');
const btnGerar = document.getElementById('btnGerar');
const btnCarregarRecentes = document.getElementById('btnCarregarRecentes');
const btnAleatorio = document.getElementById('btnAleatorio');
const btnCopiar = document.getElementById('btnCopiar');

const tituloResultadoEl = document.getElementById('tituloResultado');
const subtituloAlvoEl = document.getElementById('subtituloAlvo');
const milharPrincipalEl = document.getElementById('milharPrincipal');
const milharSecundariaEl = document.getElementById('milharSecundaria');
const bichoPrincipalEl = document.getElementById('bichoPrincipal');
const bichoSecundarioEl = document.getElementById('bichoSecundario');
const centenaResultEl = document.getElementById('centenaResult');
const dezenaResultEl = document.getElementById('dezenaResult');
const memoriaCalculoEl = document.getElementById('memoriaCalculo');

function padZero(num, size) {
    return String(num).padStart(size, '0');
}

function obterGrupoBicho(milhar) {
    const dezena = milhar % 100;
    const grupoNum = dezena === 0 ? 25 : Math.ceil(dezena / 4);
    const nomeBicho = GRUPOS_BICHO[grupoNum - 1];
    return `Grupo ${padZero(grupoNum, 2)} - ${nomeBicho}`;
}

// Identifica automaticamente o próximo horário de sorteio da banca selecionada
function obterProximoHorario(banca) {
    if (banca.horarios.length === 1) {
        return banca.horarios[0].label;
    }

    const agora = new Date();
    const minutosAtuais = agora.getHours() * 60 + agora.getMinutes();

    for (const h of banca.horarios) {
        const minutosSorteio = h.hora * 60 + h.min;
        if (minutosSorteio > minutosAtuais) {
            return `${h.label} (Hoje)`;
        }
    }

    return `${banca.horarios[0].label} (Amanhã)`;
}

// Carrega os dados exclusivos da banca selecionada e dispara o cálculo
function carregarBancaSelecionada() {
    const chave = loteriaSelect.value;
    const banca = BASES_LOTERIAS[chave];

    if (!banca) return;

    const proximo = obterProximoHorario(banca);
    proximoHorarioEl.textContent = proximo;
    bilhetesInput.value = banca.numeros.map(n => padZero(n, banca.digitos)).join(', ');
    fonteInfo.textContent = banca.descricao;

    processarPalpites();
}

// Gera 10 números aleatórios respeitando o formato da banca selecionada
function gerarSementeAleatoria() {
    const chave = loteriaSelect.value;
    const banca = BASES_LOTERIAS[chave];
    const maxValor = banca.digitos === 6 ? 100000 : 10000;

    const aleatorios = Array.from({ length: 10 }, () => Math.floor(Math.random() * maxValor));
    bilhetesInput.value = aleatorios.map(n => padZero(n, banca.digitos)).join(', ');
    fonteInfo.textContent = `Simulação aleatória para ${banca.nome}`;
    processarPalpites();
}

// Calcula os palpites exclusivamente sobre os números presentes no campo da banca ativa
function processarPalpites() {
    const chave = loteriaSelect.value;
    const banca = BASES_LOTERIAS[chave];
    const proximo = obterProximoHorario(banca);
    const texto = bilhetesInput.value;
    const numeros = texto.match(/\d+/g);

    if (!numeros || numeros.length === 0) {
        alert('Insira ao menos um número válido para análise.');
        return;
    }

    const milhares = numeros.map(n => parseInt(n, 10) % 10000);

    // 1. Cálculo Bitwise XOR
    const xorBruto = milhares.reduce((acc, val) => acc ^ val, 0);
    const milharXor = xorBruto % 10000;

    // 2. Variação Ponderada
    const somaPonderada = milhares.reduce((acc, val, idx) => acc + (val * (idx + 1)), 0);
    const milharPonderada = somaPonderada % 10000;

    const milharFormatada = padZero(milharXor, 4);
    const ponderadaFormatada = padZero(milharPonderada, 4);

    // Atualiza tela com os dados específicos da banca
    tituloResultadoEl.textContent = `Análise: ${banca.nome}`;
    subtituloAlvoEl.textContent = `Alvo: ${proximo}`;
    milharPrincipalEl.textContent = milharFormatada;
    milharSecundariaEl.textContent = ponderadaFormatada;
    bichoPrincipalEl.textContent = obterGrupoBicho(milharXor);
    bichoSecundarioEl.textContent = obterGrupoBicho(milharPonderada);
    centenaResultEl.textContent = milharFormatada.slice(1);
    dezenaResultEl.textContent = milharFormatada.slice(2);

    // Log detalhado
    let log = `Banca Ativa : ${banca.nome}\n`;
    log += `Próximo     : ${proximo}\n`;
    log += `---------------------------------------\n`;
    milhares.forEach((m, i) => {
        log += `#${padZero(i + 1, 2)}: ${padZero(m, 4)} -> ${m.toString(2).padStart(14, '0')}\n`;
    });
    log += `---------------------------------------\n`;
    log += `XOR Bruto   : ${xorBruto} (${xorBruto.toString(2).padStart(14, '0')})\n`;
    log += `Resultado   : ${milharFormatada} (${obterGrupoBicho(milharXor)})`;

    memoriaCalculoEl.textContent = log;
}

function copiarPalpite() {
    const banca = BASES_LOTERIAS[loteriaSelect.value].nome;
    const alvo = subtituloAlvoEl.textContent;
    const m1 = milharPrincipalEl.textContent;
    const b1 = bichoPrincipalEl.textContent;
    const m2 = milharSecundariaEl.textContent;
    const b2 = bichoSecundarioEl.textContent;

    const textoCopia = `🎲 *${banca}* (${alvo})\n` +
                       `• Milhar XOR: *${m1}* (${b1})\n` +
                       `• Variação: *${m2}* (${b2})\n` +
                       `• Centena: *${centenaResultEl.textContent}* | Dezena: *${dezenaResultEl.textContent}*`;

    navigator.clipboard.writeText(textoCopia).then(() => {
        const original = btnCopiar.textContent;
        btnCopiar.textContent = "Copiado!";
        setTimeout(() => btnCopiar.textContent = original, 2000);
    });
}

// Garante que qualquer mudança no seletor atualize os dados da banca imediatamente
loteriaSelect.addEventListener('change', carregarBancaSelecionada);
loteriaSelect.addEventListener('input', carregarBancaSelecionada);
btnGerar.addEventListener('click', processarPalpites);
btnCarregarRecentes.addEventListener('click', carregarBancaSelecionada);
btnAleatorio.addEventListener('click', gerarSementeAleatoria);
btnCopiar.addEventListener('click', copiarPalpite);

window.addEventListener('DOMContentLoaded', carregarBancaSelecionada);
