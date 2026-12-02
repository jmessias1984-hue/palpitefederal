// Base padrão com os concursos 6121 e 6120
const ULTIMOS_CONCURSOS = [
    12204, 81140, 2659, 1341, 53775,
    81944, 41393, 22506, 62946, 36546
];

const bilhetesInput = document.getElementById('bilhetesInput');
const btnGerar = document.getElementById('btnGerar');
const btnCarregarRecentes = document.getElementById('btnCarregarRecentes');
const btnAleatorio = document.getElementById('btnAleatorio');
const resultadoArea = document.getElementById('resultadoArea');

const milharPrincipalEl = document.getElementById('milharPrincipal');
const milharSecundariaEl = document.getElementById('milharSecundaria');
const centenaResultEl = document.getElementById('centenaResult');
const dezenaResultEl = document.getElementById('dezenaResult');
const memoriaCalculoEl = document.getElementById('memoriaCalculo');

// Formata número com zeros à esquerda
function padZero(num, size) {
    return String(num).padStart(size, '0');
}

// Carrega os resultados recentes no campo de texto
function carregarBaseRecente() {
    bilhetesInput.value = ULTIMOS_CONCURSOS.map(n => padZero(n, 6)).join(', ');
    processarPalpites();
}

// Gera 10 bilhetes aleatórios para simular novos cenários automaticamente
function gerarSementeAleatoria() {
    const aleatorios = Array.from({ length: 10 }, () => Math.floor(Math.random() * 100000));
    bilhetesInput.value = aleatorios.map(n => padZero(n, 6)).join(', ');
    processarPalpites();
}

// Executa a fórmula XOR e a Variação Ponderada
function processarPalpites() {
    const texto = bilhetesInput.value;
    // Extrai qualquer sequência numérica digitada
    const numeros = texto.match(/\d+/g);

    if (!numeros || numeros.length === 0) {
        alert('Por favor, insira pelo menos um número de bilhete válido.');
        return;
    }

    // Extrai apenas as milhares (% 10000)
    const milhares = numeros.map(n => parseInt(n, 10) % 10000);

    // 1. Cálculo Bitwise XOR
    const xorBruto = milhares.reduce((acc, val) => acc ^ val, 0);
    const milharXor = xorBruto % 10000;

    // 2. Cálculo Variação Secundária (Soma Ponderada mod 10000)
    const somaPonderada = milhares.reduce((acc, val, index) => acc + (val * (index + 1)), 0);
    const milharPonderada = somaPonderada % 10000;

    // 3. Derivados (Centena e Dezena da milhar principal)
    const milharFormatada = padZero(milharXor, 4);
    const centenaFormatada = milharFormatada.slice(1);
    const dezenaFormatada = milharFormatada.slice(2);

    // Atualiza a interface
    milharPrincipalEl.textContent = milharFormatada;
    milharSecundariaEl.textContent = padZero(milharPonderada, 4);
    centenaResultEl.textContent = centenaFormatada;
    dezenaResultEl.textContent = dezenaFormatada;

    // Monta o log de memória de cálculo em binário (14 bits)
    let log = `Milhares extraídas (% 10000):\n`;
    milhares.forEach((m, i) => {
        log += `#${padZero(i + 1, 2)}: ${padZero(m, 4)} -> ${m.toString(2).padStart(14, '0')}\n`;
    });
    log += `---------------------------------------\n`;
    log += `XOR Bruto : ${xorBruto} (${xorBruto.toString(2).padStart(14, '0')})\n`;
    log += `Final     : ${milharFormatada} (mod 10000)`;

    memoriaCalculoEl.textContent = log;
    resultadoArea.classList.remove('hidden');
}

// Eventos dos botões
btnGerar.addEventListener('click', processarPalpites);
btnCarregarRecentes.addEventListener('click', carregarBaseRecente);
btnAleatorio.addEventListener('click', gerarSementeAleatoria);

// Gera o primeiro palpite automaticamente ao carregar a página
window.addEventListener('DOMContentLoaded', carregarBaseRecente);
