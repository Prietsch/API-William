// --- PÁGINA 1: CONSULTA CNPJ (VISUAL INDUSTRIAL) ---
async function consultarCNPJ() {
    const input = document.getElementById('cnpjInput');
    const divResultado = document.getElementById('resultadoCNPJ');
    const msgErro = document.getElementById('msgErro');

    // Limpa tela
    divResultado.style.display = 'none';
    divResultado.innerHTML = '';
    msgErro.innerText = '';
    msgErro.style.display = 'none';

    // Remove tudo que não é número
    const cnpjLimpo = input.value.replace(/\D/g, '');

    if (cnpjLimpo.length !== 14) {
        msgErro.innerText = "ERRO: O CNPJ DEVE CONTER EXATAMENTE 14 DÍGITOS.";
        msgErro.style.display = 'block';
        return;
    }

    try {
        const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpjLimpo}`);

        if (!response.ok) {
            if(response.status === 404) throw new Error("ERRO 404: CNPJ NÃO ENCONTRADO.");
            throw new Error("ERRO DE CONEXÃO COM O SERVIDOR.");
        }

        const data = await response.json();

        // AQUI ESTAVA O PROBLEMA: Agora o estilo é PRETO e BRANCO
        divResultado.innerHTML = `
            <div style="margin-top: 25px; text-align: left; background: #050505; padding: 25px; border: 2px solid var(--primary); border-left: 10px solid var(--primary);">
                <h3 style="color: #fff; margin-bottom: 20px; font-size:1.1rem; border-bottom: 1px solid #333; padding-bottom: 10px;">
                    >> DADOS_CONFIRMADOS
                </h3>
                
                <p style="margin-bottom: 10px;">
                    <strong style="color: var(--primary); font-size: 0.8rem;">RAZÃO SOCIAL:</strong><br> 
                    <span style="color: #fff; font-size: 1.1rem; font-weight: bold;">${data.razao_social}</span>
                </p>
                
                <p style="margin-bottom: 10px;">
                    <strong style="color: var(--primary); font-size: 0.8rem;">NOME FANTASIA:</strong><br> 
                    <span style="color: #ccc;">${data.nome_fantasia || 'N/A'}</span>
                </p>
                
                <div style="display: flex; gap: 20px; margin-top: 15px;">
                    <div>
                        <strong style="color: var(--primary); font-size: 0.8rem;">STATUS:</strong><br> 
                        <span style="font-weight:bold; color:${data.descricao_situacao_cadastral === 'ATIVA' ? '#00ff00' : '#ff0000'}">
                            [ ${data.descricao_situacao_cadastral} ]
                        </span>
                    </div>
                    <div>
                        <strong style="color: var(--primary); font-size: 0.8rem;">UF:</strong><br> 
                        <span style="color: #fff;">${data.uf}</span>
                    </div>
                </div>
                
                <p style="margin-top: 10px;">
                    <strong style="color: var(--primary); font-size: 0.8rem;">CIDADE:</strong><br> 
                    <span style="color: #fff;">${data.municipio}</span>
                </p>
            </div>
        `;
        divResultado.style.display = 'block';

    } catch (error) {
        msgErro.innerText = error.message.toUpperCase();
        msgErro.style.display = 'block';
    }
}


// --- PÁGINA 2: DASHBOARD (MANTIDA IGUAL) ---
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById('itunesContent')) {
        carregariTunes();
        carregarJogoSteam(); 
        carregarFilme();    
    }
});

// API 1: iTunes (Rock/Metal)
async function carregariTunes() {
    const container = document.getElementById('itunesContent');
    const artistas = ['Metallica', 'AC/DC', 'Iron Maiden', 'Nirvana', 'Linkin Park', 'System of a Down', 'Guns N Roses', 'Slipknot'];
    const artistaSorteado = artistas[Math.floor(Math.random() * artistas.length)];

    try {
        const response = await fetch(`https://itunes.apple.com/search?term=${artistaSorteado}&limit=20&entity=song`);
        if (!response.ok) throw new Error('ERRO DE REDE');
        const data = await response.json();
        
        const randomIndex = Math.floor(Math.random() * data.results.length);
        const track = data.results[randomIndex];

        container.innerHTML = `
            <img src="${track.artworkUrl100}" class="content-img" style="height: 120px; width: 120px; display:block; margin: 0 auto 15px auto; border: 2px solid #333;">
            <strong style="display:block; margin-bottom: 5px; color: #fff;">${track.trackName.toUpperCase()}</strong>
            <p style="color:var(--text-muted); font-size:0.9rem; margin:0 0 15px 0;">${track.artistName.toUpperCase()}</p>
            <audio controls>
                <source src="${track.previewUrl}" type="audio/mp4">
            </audio>
        `;
    } catch (error) {
        container.innerHTML = `<p class="error-msg" style="background:none; border:none; padding:0;">${error.message}</p>`;
    }
}

// API 2: CheapShark (Jogos Steam)
async function carregarJogoSteam() {
    const container = document.getElementById('gameContent');
    try {
        const response = await fetch('https://www.cheapshark.com/api/1.0/deals?storeID=1&upperPrice=50&sortBy=Metacritic');
        if (!response.ok) throw new Error('ERRO STEAM');
        const data = await response.json();
        
        const randomIndex = Math.floor(Math.random() * 20); 
        const game = data[randomIndex];

        container.innerHTML = `
            <img src="${game.thumb}" class="content-img" alt="${game.title}" style="object-fit: cover;">
            <strong style="color: #fff; display:block; margin-bottom:5px;">${game.title.toUpperCase()}</strong>
            <p style="color:var(--text-muted); font-size:0.85rem;">
                METACRITIC: <span style="color:var(--primary); font-weight:bold;">${game.metacriticScore}/100</span>
            </p>
            <div style="margin-top:10px;">
                <span class="badge">STEAM_KEY</span>
                <span class="badge">$${game.salePrice}</span>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `<p class="error-msg" style="background:none; border:none; padding:0;">${error.message}</p>`;
    }
}

// API 3: Studio Ghibli
async function carregarFilme() {
    const container = document.getElementById('movieContent');
    try {
        const response = await fetch('https://ghibliapi.vercel.app/films');
        if (!response.ok) throw new Error('ERRO GHIBLI');
        const data = await response.json();
        const randomFilm = data[Math.floor(Math.random() * data.length)];

        container.innerHTML = `
            <img src="${randomFilm.image}" class="content-img" alt="${randomFilm.title}">
            <strong style="color: #fff;">${randomFilm.title.toUpperCase()}</strong>
            <p style="color:var(--text-muted); font-size:0.85rem; margin-top:5px;">
                LANÇAMENTO: ${randomFilm.release_date}
            </p>
        `;
    } catch (error) {
        container.innerHTML = `<p class="error-msg" style="background:none; border:none; padding:0;">${error.message}</p>`;
    }
}