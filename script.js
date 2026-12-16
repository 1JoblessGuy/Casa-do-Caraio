const seta = document.getElementById('seta');
const container = document.querySelector('.container');
const barraVida = document.getElementById('barraVida');
const barraXP = document.getElementById('barraXP');
const levelDisplay = document.getElementById('levelDisplay');
const levelUpScreen = document.getElementById('levelUpScreen');
const opcoesMelhorias = document.getElementById('opcoesMelhorias');
const gameOverScreen = document.getElementById('gameOver');
const finalStats = document.getElementById('finalStats');

let projeteis = [];
let inimigos = [];
let vida = 100;
let jogoAtivo = true;
let jogoPausado = false;
let ultimaPosicaoSeta = { x: 0, y: 0 };
let spawnTimer = 0;
let spawnInterval = 120;

let stats = {
    level: 1,
    xp: 0,
    xpNecessario: 5,
    vidaMaxima: 100,
    dano: 1,
    velocidadeProjetil: 10,
    tamanhoProjetil: 10,
    cadencia: 0,
    ultimoTiro: 0,
    xpPorKill: 1,
    tipoDisparo: 'normal',
    projeteisPorTiro: 1
};

const melhorias = [
    {
        id: 'dano',
        nome: '💥 Mais Dano',
        descricao: '+1 dano por projétil',
        nivel: 0,
        aplicar: () => { stats.dano += 1; }
    },
    {
        id: 'velProjetil',
        nome: '⚡ Projétil Rápido',
        descricao: '+3 velocidade do projétil',
        nivel: 0,
        aplicar: () => { stats.velocidadeProjetil += 3; }
    },
    {
        id: 'tamanho',
        nome: '🎯 Projétil Grande',
        descricao: '+5 tamanho do projétil',
        nivel: 0,
        aplicar: () => { stats.tamanhoProjetil += 5; }
    },
    {
        id: 'cadencia',
        nome: '🔥 Cadência',
        descricao: 'Atira mais rápido',
        nivel: 0,
        aplicar: () => { stats.cadencia = Math.max(0, stats.cadencia - 5); }
    },
    {
        id: 'vidaMax',
        nome: '❤️ Vida Máxima',
        descricao: '+25 vida máxima (cura total)',
        nivel: 0,
        aplicar: () => { 
            stats.vidaMaxima += 25; 
            vida = stats.vidaMaxima;
            barraVida.style.width = '100%';
        }
    },
    {
        id: 'xpKill',
        nome: '📚 Mais XP',
        descricao: '+1 XP por inimigo morto',
        nivel: 0,
        aplicar: () => { stats.xpPorKill += 1; }
    },
    {
        id: 'shotgun',
        nome: '🔫 Tiro de Doze',
        descricao: '+5 projéteis em leque',
        nivel: 0,
        aplicar: () => { 
            stats.tipoDisparo = 'shotgun';
            stats.projeteisPorTiro += 5;
        }
    }
];

document.addEventListener('mousemove', (e) => {
    if (!jogoAtivo || jogoPausado) return;

    const rect = container.getBoundingClientRect();
    const centroX = rect.left + rect.width / 2;
    const centroY = rect.top + rect.height / 2;

    const pontos = [
        { x: centroX, y: rect.top },
        { x: centroX, y: rect.bottom },
        { x: rect.left, y: centroY },
        { x: rect.right, y: centroY },
        { x: rect.left, y: rect.top },
        { x: rect.right, y: rect.top },
        { x: rect.left, y: rect.bottom },
        { x: rect.right, y: rect.bottom }
    ];

    let pontoMaisProximo = pontos[0];
    let menorDistancia = Infinity;

    for (let ponto of pontos) {
        const dx = e.clientX - ponto.x;
        const dy = e.clientY - ponto.y;
        const distancia = Math.sqrt(dx * dx + dy * dy);
        if (distancia < menorDistancia) {
            menorDistancia = distancia;
            pontoMaisProximo = ponto;
        }
    }

    seta.style.left = (pontoMaisProximo.x - rect.left) + 'px';
    seta.style.top = (pontoMaisProximo.y - rect.top) + 'px';

    const dx = e.clientX - pontoMaisProximo.x;
    const dy = e.clientY - pontoMaisProximo.y;
    const angulo = Math.atan2(dy, dx) * 180 / Math.PI;
    seta.style.transform = `translate(-15px, -20px) rotate(${angulo}deg)`;

    ultimaPosicaoSeta = { x: pontoMaisProximo.x, y: pontoMaisProximo.y };
});

document.addEventListener('click', (e) => {
    if (!jogoAtivo || jogoPausado) return;
    if (stats.ultimoTiro > 0) return;

    const dx = e.clientX - ultimaPosicaoSeta.x;
    const dy = e.clientY - ultimaPosicaoSeta.y;
    const anguloBase = Math.atan2(dy, dx);

    let angulos = [anguloBase];
    
    if (stats.tipoDisparo === 'shotgun') {
        angulos = [];
        const dispersao = 0.4;
        for (let i = 0; i < stats.projeteisPorTiro; i++) {
            const offset = (i - (stats.projeteisPorTiro - 1) / 2) * dispersao;
            angulos.push(anguloBase + offset);
        }
    }

    angulos.forEach(angulo => {
        const vx = Math.cos(angulo) * stats.velocidadeProjetil;
        const vy = Math.sin(angulo) * stats.velocidadeProjetil;

        const projetil = {
            elemento: document.createElement('div'),
            x: ultimaPosicaoSeta.x,
            y: ultimaPosicaoSeta.y,
            vx: vx,
            vy: vy,
            dano: stats.dano,
            tamanho: stats.tamanhoProjetil
        };

        projetil.elemento.className = 'projetil';
        projetil.elemento.style.width = stats.tamanhoProjetil + 'px';
        projetil.elemento.style.height = stats.tamanhoProjetil + 'px';
        document.body.appendChild(projetil.elemento);
        projeteis.push(projetil);
    });

    stats.ultimoTiro = stats.cadencia;
});

function spawnInimigo() {
    const lado = Math.floor(Math.random() * 4);
    let x, y;
    switch(lado) {
        case 0: x = Math.random() * window.innerWidth; y = -50; break;
        case 1: x = window.innerWidth + 50; y = Math.random() * window.innerHeight; break;
        case 2: x = Math.random() * window.innerWidth; y = window.innerHeight + 50; break;
        case 3: x = -50; y = Math.random() * window.innerHeight; break;
    }

    const inimigo = {
        elemento: document.createElement('div'),
        x: x, y: y,
        velocidade: 2,
        vida: 1
    };

    inimigo.elemento.className = 'inimigo';
    document.body.appendChild(inimigo.elemento);
    inimigos.push(inimigo);
}

function ganharXP(qtd) {
    stats.xp += qtd;
    while (stats.xp >= stats.xpNecessario) {
        stats.xp -= stats.xpNecessario;
        stats.level++;
        stats.xpNecessario = Math.floor(stats.xpNecessario * 1.5);
        levelDisplay.textContent = 'Nível ' + stats.level;
        mostrarTelaMelhorias();
    }
    barraXP.style.width = (stats.xp / stats.xpNecessario * 100) + '%';
}

function mostrarTelaMelhorias() {
    jogoPausado = true;
    opcoesMelhorias.innerHTML = '';

    const disponiveis = [...melhorias];
    const escolhidas = [];
    for (let i = 0; i < 3 && disponiveis.length > 0; i++) {
        const idx = Math.floor(Math.random() * disponiveis.length);
        escolhidas.push(disponiveis[idx]);
        disponiveis.splice(idx, 1);
    }

    escolhidas.forEach(melhoria => {
        const cartao = document.createElement('div');
        cartao.className = 'cartao-melhoria';
        cartao.innerHTML = `
            <h2>${melhoria.nome}</h2>
            <p>${melhoria.descricao}</p>
            <div class="nivel">Nível atual: ${melhoria.nivel}</div>
        `;
        cartao.onclick = () => {
            melhoria.aplicar();
            melhoria.nivel++;
            levelUpScreen.style.display = 'none';
            jogoPausado = false;
        };
        opcoesMelhorias.appendChild(cartao);
    });

    levelUpScreen.style.display = 'flex';
}

function loopDoJogo() {
    if (!jogoAtivo) return;
    if (jogoPausado) {
        requestAnimationFrame(loopDoJogo);
        return;
    }

    if (stats.ultimoTiro > 0) stats.ultimoTiro--;

    spawnTimer++;
    if (spawnTimer >= spawnInterval) {
        spawnInimigo();
        spawnTimer = 0;
        if (spawnInterval > 40) spawnInterval -= 2;
    }

    for (let i = projeteis.length - 1; i >= 0; i--) {
        const p = projeteis[i];
        p.x += p.vx;
        p.y += p.vy;
        p.elemento.style.left = p.x + 'px';
        p.elemento.style.top = p.y + 'px';

        if (p.x < -50 || p.x > window.innerWidth + 50 || 
            p.y < -50 || p.y > window.innerHeight + 50) {
            p.elemento.remove();
            projeteis.splice(i, 1);
        }
    }

    const rect = container.getBoundingClientRect();
    const centroCuboX = rect.left + rect.width / 2;
    const centroCuboY = rect.top + rect.height / 2;

    for (let i = inimigos.length - 1; i >= 0; i--) {
        const inim = inimigos[i];
        const dx = centroCuboX - inim.x;
        const dy = centroCuboY - inim.y;
        const distancia = Math.sqrt(dx * dx + dy * dy);
        
        inim.x += (dx / distancia) * inim.velocidade;
        inim.y += (dy / distancia) * inim.velocidade;
        inim.elemento.style.left = inim.x + 'px';
        inim.elemento.style.top = inim.y + 'px';

        if (distancia < 115) {
            vida -= 10;
            barraVida.style.width = Math.max(0, vida / stats.vidaMaxima * 100) + '%';
            inim.elemento.remove();
            inimigos.splice(i, 1);
            if (vida <= 0) { gameOver(); return; }
            continue;
        }

        for (let j = projeteis.length - 1; j >= 0; j--) {
            const p = projeteis[j];
            const distP = Math.sqrt((p.x - inim.x) ** 2 + (p.y - inim.y) ** 2);
            
            if (distP < 15 + p.tamanho / 2) {
                inim.vida -= p.dano;
                p.elemento.remove();
                projeteis.splice(j, 1);
                
                if (inim.vida <= 0) {
                    inim.elemento.remove();
                    inimigos.splice(i, 1);
                    ganharXP(stats.xpPorKill);
                }
                break;
            }
        }
    }

    requestAnimationFrame(loopDoJogo);
}

function gameOver() {
    jogoAtivo = false;
    finalStats.textContent = `Você chegou ao nível ${stats.level}`;
    gameOverScreen.style.display = 'block';
}

function reiniciarJogo() {
    projeteis.forEach(p => p.elemento.remove());
    inimigos.forEach(i => i.elemento.remove());
    projeteis = [];
    inimigos = [];
    vida = 100;
    stats = {
        level: 1, xp: 0, xpNecessario: 5,
        vidaMaxima: 100, dano: 1, velocidadeProjetil: 10,
        tamanhoProjetil: 10, cadencia: 0, ultimoTiro: 0, xpPorKill: 1,
        tipoDisparo: 'normal', projeteisPorTiro: 1
    };
    melhorias.forEach(m => m.nivel = 0);
    barraVida.style.width = '100%';
    barraXP.style.width = '0%';
    levelDisplay.textContent = 'Nível 1';
    jogoAtivo = true;
    jogoPausado = false;
    spawnTimer = 0;
    spawnInterval = 120;
    gameOverScreen.style.display = 'none';
    loopDoJogo();
}

loopDoJogo();
