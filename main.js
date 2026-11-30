/* =====================================================
   BONAFIDE BARBEARIA — CONFIGURAÇÕES (edite só esta parte)
===================================================== */

const CONFIG = {
    whatsapp: "5551999999999",          // DDI + DDD + número, só dígitos

    abre: "09:00",
    fecha: "20:00",
    passoMin: 30,                        // intervalo entre horários

    diasAbertos: [1, 2, 3, 4, 5, 6],     // 0 = domingo ... 6 = sábado
    diasMostrados: 14,                   // quantos dias abertos aparecem (a partir de hoje)

    // foto: "img/thiago.jpg" (sem foto, aparece a inicial do nome)
    // Os textos abaixo são exemplos: troque pelos dados reais da equipe.
    barbeiros: [
        { nome: "Thiago", cargo: "Mestre da navalha", bio: "Barba clássica com toalha quente e navalha.", foto: "" },
        { nome: "Rafael", cargo: "Degradê e pompadour", bio: "Cortes marcados e acabamento limpo.", foto: "" },
        { nome: "Diego", cargo: "Corte social", bio: "Visual alinhado, do social ao infantil.", foto: "" }
    ],

    local: "Bonafide Barbearia",
    endereco: "Rua Fernando Ferrari, 843, Esteio.",

    // Vídeo de fundo da tela inicial: salve o arquivo como video/hero.mp4 (toca sozinho, sem som, em repetição)
    videoHero: "video/hero.mp4",

    // Fotos que passam na tela inicial (opcional, só usadas se não houver vídeo). Ex.: ["img/foto1.jpg", "img/foto2.jpg"]
    fotos: [],

    mapaEmbed: "",                       // opcional: src do iframe do Google Maps (Compartilhar > Incorporar um mapa)
    instagram: "bonafidebarbearia",      // sem o @

    pinPainel: "1234"                    // senha da Área do barbeiro
};


/* =====================================================
   SERVIÇOS (aparecem na tabela de preços e no agendamento)
===================================================== */

const SERVICOS = [
    { id: "corte", nome: "Corte masculino", preco: 45, duracao: 30 },
    { id: "barba", nome: "Barba na navalha", preco: 35, duracao: 30 },
    { id: "combo", nome: "Corte + barba", preco: 75, duracao: 60, destaque: true },
    { id: "acabamento", nome: "Acabamento (pezinho)", preco: 15, duracao: 15 },
    { id: "sobrancelha", nome: "Sobrancelha", preco: 15, duracao: 15 },
    { id: "infantil", nome: "Corte infantil", preco: 40, duracao: 30 }
];


/* =====================================================
   PLANOS DE ASSINATURA (1 visita por semana)
   servicoId = serviço de referência para calcular a economia
===================================================== */

const PLANOS = [
    {
        id: "plano-corte",
        nome: "Corte semanal",
        servicoId: "corte",
        visitas: 4,
        mensal: 150,
        beneficios: ["4 cortes por mês", "Horário reservado"]
    },
    {
        id: "plano-barba",
        nome: "Barba semanal",
        servicoId: "barba",
        visitas: 4,
        mensal: 110,
        beneficios: ["4 barbas por mês", "Toalha quente e navalha"]
    },
    {
        id: "plano-combo",
        nome: "Corte + barba semanal",
        servicoId: "combo",
        visitas: 4,
        mensal: 230,
        destaque: true,
        beneficios: ["4 cortes + 4 barbas por mês", "Horário reservado"]
    }
];


/* =====================================================
   CAMISAS À VENDA (o pedido sai pelo WhatsApp)
===================================================== */

const CAMISAS = [
    {
        id: "oversized-preta",
        nome: "Camiseta Oversized Preta",
        descricao: "Marca no peito e a estampa Bonafide nas costas.",
        preco: 89.9,                      // exemplo: troque pelo valor real
        tamanhos: ["P", "M", "G", "GG"],
        frente: "img/camisa-frente.jpg",
        costas: "img/camisa-costas.jpg"
    }
];


/* =====================================================
   FUNÇÕES AUXILIARES
===================================================== */

const $ = seletor => document.querySelector(seletor);

const CHAVE = "bonafide_agendamentos";
const CHAVE_CLIENTE = "bonafide_cliente";

const brl = valor => Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const brlInt = valor => Number.isInteger(valor)
    ? Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })
    : brl(valor);
const apenasNumeros = valor => String(valor || "").replace(/\D/g, "");

const paraMin = hora => {
    const [h, m] = hora.split(":").map(Number);
    return h * 60 + m;
};

const paraHHMM = minutos =>
    `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;

const isoData = data =>
    `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}`;

const dataBR = iso => iso ? iso.split("-").reverse().join("/") : "";
const servicoPorId = id => SERVICOS.find(s => s.id === id);
const planoPorId = id => PLANOS.find(p => p.id === id);

const nomesDias = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[c]);
}

function formatarTelefone(valor) {
    const numeros = apenasNumeros(valor).slice(0, 11);

    if (!numeros.length) return "";
    if (numeros.length <= 2) return `(${numeros}`;

    const ddd = numeros.slice(0, 2);
    const numero = numeros.slice(2);

    if (numeros.length <= 6) return `(${ddd}) ${numero}`;
    if (numeros.length === 11) return `(${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}`;

    return `(${ddd}) ${numero.slice(0, 4)}-${numero.slice(4)}`;
}

function telefoneValido(valor) {
    const n = apenasNumeros(valor);
    return n.length === 10 || n.length === 11;
}

function aplicarMascaraTelefone(campo) {
    if (!campo) return;
    campo.addEventListener("input", () => { campo.value = formatarTelefone(campo.value); });
}

aplicarMascaraTelefone($("#telefone"));
aplicarMascaraTelefone($("#cancel-telefone"));


/* =====================================================
   ARMAZENAMENTO (localStorage — troque por Supabase depois)
===================================================== */

function lerAgendamentos() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE));
        return Array.isArray(dados) ? dados : [];
    } catch {
        return [];
    }
}

function gravarAgendamentos(lista) {
    try {
        localStorage.setItem(CHAVE, JSON.stringify(lista));
        return true;
    } catch (erro) {
        console.error(erro);
        return false;
    }
}

function lerCliente() {
    try { return JSON.parse(localStorage.getItem(CHAVE_CLIENTE)) || {}; } catch { return {}; }
}

function gravarCliente(cliente) {
    try { localStorage.setItem(CHAVE_CLIENTE, JSON.stringify(cliente)); return true; } catch { return false; }
}

function agendamentoAtivo(a) {
    return a.status !== "cancelado" && a.cancelado !== true;
}


/* =====================================================
   TEXTOS E LINKS AUTOMÁTICOS
===================================================== */

const linkZap = texto => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;

if ($("#ano")) $("#ano").textContent = new Date().getFullYear();

const diasPadrao = CONFIG.diasAbertos.length === 6 && !CONFIG.diasAbertos.includes(0);   // segunda a sábado

if ($("#info-funcionamento")) {
    const dias = diasPadrao ? "Segunda a sábado" : CONFIG.diasAbertos.map(d => nomesDias[d]).join(", ");
    $("#info-funcionamento").textContent = `${dias}, das ${CONFIG.abre} às ${CONFIG.fecha}`;
}

if ($("#hero-chips")) {
    const dias = diasPadrao
        ? "Segunda a sábado"
        : CONFIG.diasAbertos.map(d => nomesDias[d].slice(0, 3)).join(", ");

    $("#hero-chips").innerHTML = `<li>${dias}, das ${CONFIG.abre} às ${CONFIG.fecha}</li>`;
}

// WhatsApp do cabeçalho e do rodapé
["#header-whatsapp", "#footer-whatsapp"].forEach(seletor => {
    const link = $(seletor);
    if (link) link.href = linkZap(`Olá! Gostaria de entrar em contato com a ${CONFIG.local}.`);
});

const linkMapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.endereco)}`;

if ($("#info-endereco")) $("#info-endereco").textContent = CONFIG.endereco;
if ($("#link-mapa")) $("#link-mapa").href = linkMapa;
if ($("#mapa-frame")) {
    // se você colou o link do "Incorporar um mapa" do Google Maps em CONFIG.mapaEmbed, ele tem prioridade
    $("#mapa-frame").src = CONFIG.mapaEmbed || `https://www.google.com/maps?q=${encodeURIComponent(CONFIG.endereco)}&output=embed`;
}
if ($("#mapa-fallback")) $("#mapa-fallback").href = linkMapa;
if ($("#como-chegar")) $("#como-chegar").href = linkMapa;
if ($("#endereco-confirmado")) $("#endereco-confirmado").textContent = CONFIG.endereco;

// Instagram: só o @ é um link (o ícone ao lado é decorativo)
if ($("#instagram-usuario")) {
    $("#instagram-usuario").href = `https://www.instagram.com/${CONFIG.instagram}/`;
    $("#instagram-usuario").textContent = `@${CONFIG.instagram}`;
}


/* =====================================================
   SEÇÕES DA PÁGINA INICIAL: BARBEIROS, PREÇOS E PLANOS
===================================================== */

let barbeiroPre = "";   // barbeiro escolhido no perfil (pula a etapa 1)
let planoPre = "";      // plano escolhido na seção de assinatura (pede só o barbeiro e o horário)

function fotoOuInicial(barbeiro) {
    return barbeiro.foto
        ? `<img src="${escaparHTML(barbeiro.foto)}" alt="Foto de ${escaparHTML(barbeiro.nome)}" loading="lazy">`
        : `<span class="inicial" aria-hidden="true">${escaparHTML(barbeiro.nome.charAt(0))}</span>`;
}

function renderPerfis() {
    const lista = $("#lista-perfis");
    if (!lista) return;

    lista.innerHTML = CONFIG.barbeiros.map(b => `
        <article class="perfil">
            <div class="perfil-foto">${fotoOuInicial(b)}</div>
            <p class="rotulo">${escaparHTML(b.cargo || "")}</p>
            <h3>${escaparHTML(b.nome)}</h3>
            <p class="perfil-bio">${escaparHTML(b.bio || "")}</p>
            <button type="button" class="btn" data-barbeiro="${escaparHTML(b.nome)}">Agendar</button>
        </article>
    `).join("");

    lista.addEventListener("click", evento => {
        const botao = evento.target.closest("[data-barbeiro]");
        if (!botao) return;

        barbeiroPre = botao.dataset.barbeiro;
        location.hash = "#agendar";
    });
}

/* ---------- Fotos que passam na tela inicial ---------- */

function iniciarHero() {
    const caixa = $("#hero-slides");
    const pontos = $("#hero-pontos");
    const fotos = CONFIG.fotos || [];

    if (!caixa) return;

    // vídeo em arquivo: toca ao fundo, sem som, em repetição
    if (CONFIG.videoHero) {
        caixa.innerHTML = `<video class="hero-video" src="${escaparHTML(encodeURI(CONFIG.videoHero))}" autoplay muted loop playsinline preload="auto"></video>`;

        const video = caixa.firstElementChild;
        video.muted = true;
        video.addEventListener("error", () => video.remove());   // arquivo não encontrado: fica o fundo preto
        video.play().catch(() => {});
        return;
    }

    if (!fotos.length) return;   // sem vídeo nem fotos: fica o fundo preto

    caixa.innerHTML = fotos
        .map(foto => `<div class="hero-slide" style="background-image:url('${escaparHTML(encodeURI(foto))}')"></div>`)
        .join("");

    const slides = [...caixa.children];
    let atual = 0;
    let timer = null;

    const ir = indice => {
        atual = (indice + slides.length) % slides.length;
        slides.forEach((slide, i) => slide.classList.toggle("on", i === atual));
        pontos.querySelectorAll("button").forEach((botao, i) => botao.classList.toggle("on", i === atual));
    };

    const reiniciar = () => {
        clearInterval(timer);
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            timer = setInterval(() => ir(atual + 1), 5000);
        }
    };

    if (slides.length > 1) {
        pontos.innerHTML = slides.map((_, i) => `<button type="button" aria-label="Foto ${i + 1}"></button>`).join("");

        pontos.addEventListener("click", evento => {
            const botao = evento.target.closest("button");
            if (!botao) return;

            ir([...pontos.children].indexOf(botao));
            reiniciar();
        });

        reiniciar();
    }

    ir(0);
}

function renderCamisas() {
    const lista = $("#lista-camisas");
    if (!lista) return;

    lista.innerHTML = CAMISAS.map(c => `
        <article class="camisa" data-id="${escaparHTML(c.id)}">
            <div class="camisa-galeria">
                <div class="camisa-palco">
                    <img src="${escaparHTML(c.frente)}" alt="${escaparHTML(c.nome)}, frente" loading="lazy">
                </div>
                <div class="camisa-vistas">
                    <button type="button" class="vista on" data-vista="frente">Frente</button>
                    <button type="button" class="vista" data-vista="costas">Costas</button>
                </div>
            </div>

            <div class="camisa-info">
                <h3>${escaparHTML(c.nome)}</h3>
                <p class="camisa-desc">${escaparHTML(c.descricao || "")}</p>
                <p class="camisa-preco">${brl(c.preco)}</p>

                <span class="rotulo">Tamanho</span>
                <div class="tamanhos" role="group" aria-label="Escolha o tamanho">
                    ${c.tamanhos.map(t => `<button type="button" class="tamanho" data-tamanho="${escaparHTML(t)}">${escaparHTML(t)}</button>`).join("")}
                </div>
                <p class="camisa-aviso" role="status" aria-live="polite"></p>
                <button type="button" class="btn" data-comprar>Pedir pelo WhatsApp</button>
            </div>
        </article>
    `).join("");

    lista.addEventListener("click", evento => {
        const card = evento.target.closest(".camisa");
        if (!card) return;

        const camisa = CAMISAS.find(c => c.id === card.dataset.id);
        if (!camisa) return;

        const vista = evento.target.closest("[data-vista]");
        if (vista) {
            card.querySelector(".camisa-palco img").src = camisa[vista.dataset.vista];
            card.querySelector(".camisa-palco img").alt = `${camisa.nome}, ${vista.dataset.vista}`;
            card.querySelectorAll(".vista").forEach(b => b.classList.toggle("on", b === vista));
            return;
        }

        const tamanho = evento.target.closest("[data-tamanho]");
        if (tamanho) {
            card.querySelectorAll(".tamanho").forEach(b => b.classList.toggle("on", b === tamanho));
            card.querySelector(".camisa-aviso").textContent = "";
            return;
        }

        if (evento.target.closest("[data-comprar]")) {
            const escolhido = card.querySelector(".tamanho.on");

            if (!escolhido) {
                card.querySelector(".camisa-aviso").textContent = "Escolha o tamanho para continuar.";
                return;
            }

            window.open(linkZap(
                `Olá! Quero a ${camisa.nome} da ${CONFIG.local}.\n\n` +
                `Tamanho: ${escolhido.dataset.tamanho}\n` +
                `Valor: ${brl(camisa.preco)}`
            ), "_blank", "noopener");
        }
    });
}

function renderTabelaPrecos() {
    const corpo = $("#tabela-precos tbody");
    if (!corpo) return;

    corpo.innerHTML = SERVICOS.map(s => `
        <tr${s.destaque ? ' class="linha-destaque"' : ""}>
            <td class="servico">${escaparHTML(s.nome)}<small>${s.duracao} min</small></td>
            <td class="valor">${brlInt(s.preco)}</td>
        </tr>
    `).join("");
}

function renderPlanos() {
    const lista = $("#lista-planos");
    if (!lista) return;

    lista.innerHTML = PLANOS.map(p => {
        const servico = servicoPorId(p.servicoId);
        const economia = servico ? servico.preco * p.visitas - p.mensal : 0;

        return `
            <article class="plano${p.destaque ? " destaque" : ""}">
                ${p.destaque ? '<span class="plano-selo">Mais completo</span>' : ""}
                <p class="rotulo">${escaparHTML(p.nome)}</p>
                <p class="plano-preco"><b>${brlInt(p.mensal)}</b><span>por mês</span></p>
                ${economia > 0 ? `<p class="plano-economia">Economize ${brlInt(economia)} por mês</p>` : ""}
                <ul class="lista-estrela">
                    ${p.beneficios.map(b => `<li>${escaparHTML(b)}</li>`).join("")}
                </ul>
                <button type="button" class="btn${p.destaque ? " btn-claro" : ""}" data-plano="${escaparHTML(p.id)}">Assinar</button>
            </article>
        `;
    }).join("");

    lista.addEventListener("click", evento => {
        const botao = evento.target.closest("[data-plano]");
        if (!botao) return;

        planoPre = botao.dataset.plano;
        location.hash = "#agendar";
    });
}


/* =====================================================
   MENU MOBILE
===================================================== */

const botaoMenu = $("#menu-toggle");
const menuMobile = $("#navigation");

function fecharMenuMobile() {
    if (!botaoMenu || !menuMobile) return;

    menuMobile.classList.remove("aberto");
    botaoMenu.classList.remove("ativo");
    botaoMenu.setAttribute("aria-expanded", "false");
    botaoMenu.setAttribute("aria-label", "Abrir menu");
}

if (botaoMenu && menuMobile) {
    botaoMenu.addEventListener("click", () => {
        const aberto = menuMobile.classList.toggle("aberto");

        botaoMenu.classList.toggle("ativo", aberto);
        botaoMenu.setAttribute("aria-expanded", String(aberto));
        botaoMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    });

    menuMobile.querySelectorAll("a").forEach(link => link.addEventListener("click", fecharMenuMobile));
}

// fecha o menu ao tocar fora dele ou apertar ESC
document.addEventListener("click", evento => {
    if (menuMobile && menuMobile.classList.contains("aberto") && !evento.target.closest("#navigation, #menu-toggle")) {
        fecharMenuMobile();
    }
});
document.addEventListener("keydown", evento => { if (evento.key === "Escape") fecharMenuMobile(); });


/* =====================================================
   NAVEGAÇÃO ENTRE TELAS (#agendar = agendamento)
===================================================== */

const home = $("#home");
const telaAgendar = $("#agendar");
const secoes = document.querySelectorAll("[data-etapa]");

function rota() {
    const emAgendar = location.hash === "#agendar";
    const jaEstavaAgendando = !telaAgendar.hidden;

    home.hidden = emAgendar;
    telaAgendar.hidden = !emAgendar;
    document.body.classList.toggle("em-agendar", emAgendar);

    if (emAgendar) {
        if (!jaEstavaAgendando) {
            reiniciarFluxo();

            // veio do perfil de um barbeiro: já começa pela escolha do serviço
            if (barbeiroPre && CONFIG.barbeiros.some(b => b.nome === barbeiroPre)) {
                estado.barbeiro = barbeiroPre;
                estado.etapa = 2;
                renderServicos();
                atualizarEtapa();
            }
            if (planoPre && planoPorId(planoPre)) estado.planoPre = planoPre;
            barbeiroPre = "";
            planoPre = "";
            atualizarEtapa();
        }

        fecharMenuMobile();
        window.scrollTo(0, 0);
        return;
    }

    fecharMenuMobile();

    const alvo = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;

    if (alvo) {
        setTimeout(() => alvo.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
    } else {
        window.scrollTo(0, 0);
    }
}

window.addEventListener("hashchange", rota);


/* =====================================================
   ESTADO DO AGENDAMENTO
===================================================== */

const TITULOS = ["Escolha o profissional", "Escolha o serviço", "Escolha o dia e o horário", "Seus dados", "Tudo certo!"];

const estado = { etapa: 1, barbeiro: "", servicoId: "", planoId: "", planoPre: "", aba: "avulso", data: "", hora: "" };

let ultimoAgendamento = null;

function reiniciarFluxo() {
    estado.etapa = 1;
    estado.barbeiro = "";
    estado.servicoId = "";
    estado.planoId = "";
    estado.planoPre = "";
    estado.aba = "avulso";
    estado.data = "";
    estado.hora = "";

    const cliente = lerCliente();

    $("#nome").value = cliente.nome || "";
    $("#telefone").value = formatarTelefone(cliente.telefone || "");
    $("#erro").textContent = "";

    renderBarbeiros();
    atualizarEtapa();
}


/* ---------- Etapa 1: barbeiros ---------- */

function renderBarbeiros() {
    const lista = $("#lista-barbeiros");
    lista.innerHTML = "";

    CONFIG.barbeiros.forEach(barbeiro => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "barbeiro-card";

        const avatar = barbeiro.foto
            ? `<img class="avatar" src="${escaparHTML(barbeiro.foto)}" alt="${escaparHTML(barbeiro.nome)}">`
            : `<div class="avatar" aria-hidden="true">${escaparHTML(barbeiro.nome.charAt(0))}</div>`;

        botao.innerHTML = `
            ${avatar}
            <span>
                <strong>${escaparHTML(barbeiro.nome)}</strong>
                <span class="cargo rotulo">${escaparHTML(barbeiro.cargo || "")}</span>
            </span>
            <span class="seta" aria-hidden="true">›</span>
        `;

        botao.addEventListener("click", () => {
            estado.barbeiro = barbeiro.nome;
            estado.data = "";
            estado.hora = "";

            const plano = planoPorId(estado.planoPre);

            if (plano) {
                // veio da seção de assinatura: já sabe o plano, falta só o horário
                estado.planoId = plano.id;
                estado.servicoId = plano.servicoId;
                estado.aba = "assinatura";
                estado.etapa = 3;
                renderDatas();
            } else {
                estado.planoId = "";
                estado.servicoId = "";
                estado.etapa = 2;
                renderServicos();
            }

            atualizarEtapa();
        });

        lista.appendChild(botao);
    });
}


/* ---------- Etapa 2: avulso ou assinatura ---------- */

function renderServicos() {
    const lista = $("#lista-servicos");
    const listaPlanos = $("#lista-planos-ag");
    const assinatura = estado.aba === "assinatura";

    document.querySelectorAll(".aba").forEach(aba => {
        const ativa = aba.dataset.aba === estado.aba;
        aba.classList.toggle("on", ativa);
        aba.setAttribute("aria-selected", String(ativa));
    });

    $("#aba-nota").textContent = assinatura
        ? "Uma visita por semana. Escolha o dia da primeira; as próximas a barbearia combina com você."
        : "";

    lista.hidden = assinatura;
    listaPlanos.hidden = !assinatura;

    // avulso
    lista.innerHTML = "";

    SERVICOS.forEach((servico, indice) => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "opcao" + (servico.destaque ? " destaque" : "");

        botao.innerHTML = `
            <span class="opcao-n">${String(indice + 1).padStart(2, "0")}</span>
            <strong>${escaparHTML(servico.nome)}</strong>
            <small>${servico.duracao} minutos</small>
            <b class="opcao-preco">${brlInt(servico.preco)}</b>
        `;

        botao.addEventListener("click", () => {
            estado.servicoId = servico.id;
            estado.planoId = "";
            estado.planoPre = "";
            estado.data = "";
            estado.hora = "";
            estado.etapa = 3;

            renderDatas();
            atualizarEtapa();
        });

        lista.appendChild(botao);
    });

    // assinatura
    listaPlanos.innerHTML = "";

    PLANOS.forEach(plano => {
        const servico = servicoPorId(plano.servicoId);
        const economia = servico ? servico.preco * plano.visitas - plano.mensal : 0;

        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "opcao opcao-plano" + (plano.destaque ? " destaque" : "");

        botao.innerHTML = `
            <span class="opcao-n">Plano semanal</span>
            <strong>${escaparHTML(plano.nome)}</strong>
            <ul class="opcao-lista">${plano.beneficios.map(b => `<li>${escaparHTML(b)}</li>`).join("")}</ul>
            ${economia > 0 ? `<span class="opcao-tag">Economize ${brlInt(economia)} por mês</span>` : ""}
            <b class="opcao-preco">${brlInt(plano.mensal)}<small>por mês</small></b>
        `;

        botao.addEventListener("click", () => {
            estado.planoId = plano.id;
            estado.planoPre = plano.id;
            estado.servicoId = plano.servicoId;
            estado.data = "";
            estado.hora = "";
            estado.etapa = 3;

            renderDatas();
            atualizarEtapa();
        });

        listaPlanos.appendChild(botao);
    });
}

document.querySelectorAll(".aba").forEach(aba => {
    aba.addEventListener("click", () => {
        estado.aba = aba.dataset.aba;
        renderServicos();
    });
});


/* ---------- Horários ocupados ---------- */

function horarioOcupado(hora, duracao, data = estado.data, barbeiro = estado.barbeiro) {
    const inicioNovo = paraMin(hora);
    const fimNovo = inicioNovo + duracao;

    return lerAgendamentos().some(a => {
        if (!agendamentoAtivo(a)) return false;
        if (a.data !== data || a.barbeiro !== barbeiro || !a.hora) return false;

        const servico = servicoPorId(a.servicoId);
        const duracaoExistente = servico ? servico.duracao : CONFIG.passoMin;

        const inicioExistente = paraMin(a.hora);
        const fimExistente = inicioExistente + duracaoExistente;

        // dois horários se chocam quando um começa antes de o outro terminar
        return inicioNovo < fimExistente && fimNovo > inicioExistente;
    });
}


/* =====================================================
   LISTA DE ESPERA
   (quando TODOS os barbeiros estão reservados no dia)
===================================================== */

const CHAVE_ESPERA = "bonafide_espera";

function lerEspera() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE_ESPERA));
        return Array.isArray(dados) ? dados : [];
    } catch {
        return [];
    }
}

function gravarEspera(lista) {
    try { localStorage.setItem(CHAVE_ESPERA, JSON.stringify(lista)); return true; } catch { return false; }
}

// Quantos horários do dia ainda não passaram e quantos desses estão livres para um barbeiro
function contarHorarios(data, barbeiro, servico) {
    const agora = new Date();
    const hojeISO = isoData(agora);
    const minutosAgora = agora.getHours() * 60 + agora.getMinutes();

    let restantes = 0;
    let livres = 0;

    for (let m = paraMin(CONFIG.abre); m + servico.duracao <= paraMin(CONFIG.fecha); m += CONFIG.passoMin) {
        if (data < hojeISO || (data === hojeISO && m <= minutosAgora)) continue;

        restantes++;
        if (!horarioOcupado(paraHHMM(m), servico.duracao, data, barbeiro)) livres++;
    }

    return { restantes, livres };
}

// true quando o dia ainda tem horários, mas nenhum barbeiro tem vaga
function diaLotado(data, servico) {
    const contagens = CONFIG.barbeiros.map(b => contarHorarios(data, b.nome, servico));
    return contagens[0].restantes > 0 && contagens.every(c => c.livres === 0);
}

function mostrarListaEspera(container, servico) {
    const cliente = lerCliente();

    container.innerHTML = `
        <div class="espera">
            <strong>Agenda cheia neste dia</strong>
            <p>
                Todos os barbeiros estão com os horários reservados em ${dataBR(estado.data)}.
                Entre na lista de espera e a barbearia avisa pelo WhatsApp se um horário liberar.
            </p>

            <form id="form-espera" novalidate>
                <label for="espera-nome">Seu nome</label>
                <input type="text" id="espera-nome" autocomplete="name" placeholder="Como podemos te chamar?"
                       value="${escaparHTML(cliente.nome || "")}">

                <label for="espera-telefone">WhatsApp</label>
                <input type="tel" id="espera-telefone" autocomplete="tel" inputmode="numeric"
                       placeholder="(51) 99999-9999" maxlength="15"
                       value="${escaparHTML(formatarTelefone(cliente.telefone || ""))}">

                <p class="erro" id="erro-espera" role="alert" aria-live="polite"></p>
                <button type="submit" class="btn btn-block">Entrar na lista de espera</button>
            </form>
        </div>
    `;

    aplicarMascaraTelefone($("#espera-telefone"));

    $("#form-espera").addEventListener("submit", evento => {
        evento.preventDefault();

        const nome = $("#espera-nome").value.trim();
        const telefone = apenasNumeros($("#espera-telefone").value);
        const erro = $("#erro-espera");

        if (nome.length < 2) {
            erro.textContent = "Informe seu nome corretamente.";
            return;
        }

        if (!telefoneValido(telefone)) {
            erro.textContent = "Informe um WhatsApp válido com DDD.";
            return;
        }

        const fila = lerEspera();

        const jaEsta = fila.some(e =>
            e.status === "aguardando" &&
            e.data === estado.data &&
            e.servicoId === servico.id &&
            apenasNumeros(e.telefone) === telefone
        );

        if (!jaEsta) {
            fila.push({
                id: `esp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                nome,
                telefone,
                data: estado.data,
                servicoId: servico.id,
                status: "aguardando",
                criadoEm: new Date().toISOString()
            });

            if (!gravarEspera(fila)) {
                erro.textContent = "Não foi possível entrar na lista neste navegador.";
                return;
            }

            gravarCliente({ nome, telefone });
        }

        container.innerHTML = `
            <div class="espera espera-ok">
                <p class="ok-icone" aria-hidden="true">✓</p>
                <strong>${jaEsta ? "Você já está na lista de espera" : "Você está na lista de espera!"}</strong>
                <p>
                    Se um horário de ${escaparHTML(servico.nome)} liberar em ${dataBR(estado.data)},
                    a barbearia avisa você pelo WhatsApp.
                </p>
                <a class="btn-ghost" href="#inicio">Voltar ao início</a>
            </div>
        `;
    });
}


/* ---------- Etapa 3: datas ---------- */

function renderDatas() {
    const lista = $("#lista-datas");
    lista.innerHTML = "";

    const hoje = new Date();
    const diasDisponiveis = [];

    for (let deslocamento = 0; diasDisponiveis.length < CONFIG.diasMostrados && deslocamento < 90; deslocamento++) {
        const data = new Date(hoje);
        data.setDate(hoje.getDate() + deslocamento);

        if (CONFIG.diasAbertos.includes(data.getDay())) diasDisponiveis.push(data);
    }

    if (!diasDisponiveis.length) {
        lista.textContent = "Não há datas disponíveis.";
        $("#horarios").innerHTML = "";
        return;
    }

    const datasISO = diasDisponiveis.map(isoData);
    if (!datasISO.includes(estado.data)) estado.data = datasISO[0];

    const hojeISO = isoData(hoje);
    const amanha = new Date(hoje);
    amanha.setDate(hoje.getDate() + 1);
    const amanhaISO = isoData(amanha);

    const servicoEscolhido = servicoPorId(estado.servicoId);

    diasDisponiveis.forEach(data => {
        const iso = isoData(data);
        const lotado = servicoEscolhido ? diaLotado(iso, servicoEscolhido) : false;
        const rotulo = iso === hojeISO ? "hoje" : iso === amanhaISO ? "amanhã" : nomesDias[data.getDay()].slice(0, 3);
        const mes = data.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");

        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "data-chip";
        if (iso === estado.data) botao.classList.add("selecionado");
        if (lotado) {
            botao.classList.add("lotado");
            botao.title = "Agenda cheia: entre na lista de espera";
        }
        botao.setAttribute("aria-pressed", String(iso === estado.data));

        botao.innerHTML = `
            <small>${rotulo}</small>
            <strong>${String(data.getDate()).padStart(2, "0")}</strong>
            <small>${lotado ? "lotado" : mes}</small>
        `;

        botao.addEventListener("click", () => {
            estado.data = iso;
            estado.hora = "";

            // só troca a marcação (não refaz a lista, para a rolagem não voltar ao começo)
            lista.querySelectorAll(".data-chip").forEach(chip => {
                const ativo = chip === botao;
                chip.classList.toggle("selecionado", ativo);
                chip.setAttribute("aria-pressed", String(ativo));
            });

            renderHorarios();
        });

        lista.appendChild(botao);
    });

    renderHorarios();
}


/* ---------- Etapa 3: horários (Manhã / Tarde / Noite) ---------- */

function renderHorarios() {
    const lista = $("#horarios");
    lista.innerHTML = "";

    const servico = servicoPorId(estado.servicoId);

    if (!servico || !estado.data || !estado.barbeiro) {
        lista.textContent = "Escolha um profissional, serviço e data.";
        return;
    }

    const agora = new Date();
    const hojeISO = isoData(agora);
    const minutosAgora = agora.getHours() * 60 + agora.getMinutes();

    let disponiveis = 0;
    let periodoAtual = "";

    for (let minutos = paraMin(CONFIG.abre); minutos + servico.duracao <= paraMin(CONFIG.fecha); minutos += CONFIG.passoMin) {
        const passado = estado.data < hojeISO || (estado.data === hojeISO && minutos <= minutosAgora);
        if (passado) continue;                       // horários que já passaram nem aparecem

        const hora = paraHHMM(minutos);
        const periodo = minutos < 720 ? "Manhã" : minutos < 1080 ? "Tarde" : "Noite";

        if (periodo !== periodoAtual) {
            periodoAtual = periodo;

            const titulo = document.createElement("p");
            titulo.className = "periodo";
            titulo.textContent = periodo;
            lista.appendChild(titulo);
        }

        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "horario-opcao";
        botao.textContent = hora;

        if (horarioOcupado(hora, servico.duracao)) {
            botao.classList.add("indisponivel");
            botao.disabled = true;
            botao.title = "Horário ocupado";
        } else {
            disponiveis++;

            botao.addEventListener("click", () => {
                estado.hora = hora;
                estado.etapa = 4;

                renderResumo();
                $("#erro").textContent = "";
                atualizarEtapa();
            });
        }

        lista.appendChild(botao);
    }

    if (!disponiveis) {
        const contagem = contarHorarios(estado.data, estado.barbeiro, servico);

        // todos os barbeiros reservados -> lista de espera
        if (diaLotado(estado.data, servico)) {
            mostrarListaEspera(lista, servico);
            return;
        }

        lista.innerHTML = "";

        const aviso = document.createElement("p");
        aviso.className = "horario-vazio";
        aviso.textContent = contagem.restantes === 0
            ? "Não há mais horários neste dia. Escolha outro dia acima."
            : `${estado.barbeiro} está com a agenda cheia neste dia. Escolha outro dia ou outro barbeiro.`;
        lista.appendChild(aviso);

        // se outro barbeiro tem vaga, oferece trocar
        const outroTemVaga = contagem.restantes > 0 && CONFIG.barbeiros.some(b =>
            b.nome !== estado.barbeiro && contarHorarios(estado.data, b.nome, servico).livres > 0
        );

        if (outroTemVaga) {
            const trocar = document.createElement("button");
            trocar.type = "button";
            trocar.className = "btn-ghost";
            trocar.textContent = "Ver outros barbeiros";

            trocar.addEventListener("click", () => {
                estado.etapa = 1;
                renderBarbeiros();
                atualizarEtapa();
            });

            lista.appendChild(trocar);
        }
    }
}


/* ---------- Etapa 4: resumo ---------- */

function renderResumo() {
    const servico = servicoPorId(estado.servicoId);
    if (!servico) return;

    const plano = planoPorId(estado.planoId);

    $("#resumo").innerHTML = plano ? `
        <div class="res-linha"><span>Profissional</span><strong>${escaparHTML(estado.barbeiro)}</strong></div>
        <div class="res-linha"><span>Plano</span><strong>${escaparHTML(plano.nome)}</strong></div>
        <div class="res-linha"><span>1ª visita</span><strong>${dataBR(estado.data).slice(0, 5)} às ${escaparHTML(estado.hora)}</strong></div>
        <div class="res-linha total"><span>Por mês</span><strong>${brlInt(plano.mensal)}</strong></div>
    ` : `
        <div class="res-linha"><span>Profissional</span><strong>${escaparHTML(estado.barbeiro)}</strong></div>
        <div class="res-linha"><span>Serviço</span><strong>${escaparHTML(servico.nome)}</strong></div>
        <div class="res-linha"><span>Quando</span><strong>${dataBR(estado.data).slice(0, 5)} às ${escaparHTML(estado.hora)}</strong></div>
        <div class="res-linha total"><span>Total</span><strong>${brlInt(servico.preco)}</strong></div>
    `;
}


/* ---------- Mostrar só a etapa atual ---------- */

function atualizarEtapa() {
    secoes.forEach(secao => {
        secao.hidden = Number(secao.dataset.etapa) !== estado.etapa;
    });

    $("#titulo-etapa").textContent = TITULOS[estado.etapa - 1];

    $("#progresso").querySelectorAll("i").forEach((barra, indice) => {
        barra.classList.toggle("on", indice < Math.min(estado.etapa, 4));
    });

    // Voltar fica disponível em todas as etapas, menos na última (na etapa 1 leva ao início)
    $("#voltar").style.visibility = estado.etapa === 5 ? "hidden" : "visible";

    // Etiquetas com o que já foi escolhido
    const servico = servicoPorId(estado.servicoId);
    const plano = planoPorId(estado.planoId || estado.planoPre);
    const partes = [];

    if (estado.etapa === 1 && plano) partes.push(plano.nome);
    if (estado.etapa >= 2 && estado.etapa <= 4 && estado.barbeiro) partes.push(estado.barbeiro);
    if (estado.etapa >= 3 && estado.etapa <= 4) {
        if (plano) partes.push(plano.nome);
        else if (servico) partes.push(servico.nome);
    }
    if (estado.etapa === 4 && estado.data) partes.push(`${dataBR(estado.data).slice(0, 5)} às ${estado.hora}`);

    $("#escolhas").innerHTML = partes.map(p => `<span>${escaparHTML(p)}</span>`).join("");
    $("#escolhas").hidden = !partes.length;

    if (estado.etapa === 5 && navigator.vibrate) navigator.vibrate(40);   // vibra ao confirmar (Android)
}


/* ---------- Botão voltar ---------- */

$("#voltar").addEventListener("click", () => {
    if (estado.etapa === 1) {
        location.hash = "#inicio";
        return;
    }

    estado.etapa--;

    if (estado.etapa === 1) renderBarbeiros();
    if (estado.etapa === 2) renderServicos();
    if (estado.etapa === 3) renderDatas();
    if (estado.etapa === 4) renderResumo();

    atualizarEtapa();
});


/* ---------- Confirmar agendamento ---------- */

$("#form-dados").addEventListener("submit", evento => {
    evento.preventDefault();

    const nome = $("#nome").value.trim();
    const telefone = apenasNumeros($("#telefone").value);
    const servico = servicoPorId(estado.servicoId);

    $("#erro").textContent = "";

    if (nome.length < 2) {
        $("#erro").textContent = "Informe seu nome corretamente.";
        return;
    }

    if (!telefoneValido(telefone)) {
        $("#erro").textContent = "Informe um WhatsApp válido com DDD.";
        return;
    }

    if (!servico || !estado.barbeiro || !estado.data || !estado.hora) {
        $("#erro").textContent = "Confira os dados do seu agendamento.";
        return;
    }

    if (horarioOcupado(estado.hora, servico.duracao)) {
        $("#erro").textContent = "Esse horário acabou de ser reservado. Escolha outro.";
        estado.etapa = 3;
        renderDatas();
        atualizarEtapa();
        return;
    }

    const agora = new Date();
    const hojeISO = isoData(agora);
    const minutosAgora = agora.getHours() * 60 + agora.getMinutes();

    if (estado.data < hojeISO || (estado.data === hojeISO && paraMin(estado.hora) <= minutosAgora)) {
        $("#erro").textContent = "Esse horário já passou. Escolha outro.";
        estado.etapa = 3;
        renderDatas();
        atualizarEtapa();
        return;
    }

    const agendamento = {
        id: `bnfd-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        nome,
        telefone,
        barbeiro: estado.barbeiro,
        servicoId: estado.servicoId,
        planoId: estado.planoId || "",
        data: estado.data,
        hora: estado.hora,
        status: "ativo",
        criadoEm: new Date().toISOString()
    };

    const lista = lerAgendamentos();
    lista.push(agendamento);

    if (!gravarAgendamentos(lista)) {
        $("#erro").textContent = "Não foi possível salvar o agendamento neste navegador.";
        return;
    }

    gravarCliente({ nome, telefone });
    ultimoAgendamento = agendamento;

    mostrarConfirmacao(agendamento);

    estado.etapa = 5;
    atualizarEtapa();
});


/* ---------- Etapa 5: confirmação ---------- */

function mostrarConfirmacao(agendamento) {
    const servico = servicoPorId(agendamento.servicoId);
    if (!servico) return;

    const plano = planoPorId(agendamento.planoId);

    $("#confirmacao-detalhes").innerHTML = `
        <li><span>Profissional</span> ${escaparHTML(agendamento.barbeiro)}</li>
        <li><span>${plano ? "Plano" : "Serviço"}</span> ${escaparHTML(plano ? plano.nome : servico.nome)}</li>
        <li><span>${plano ? "1ª visita" : "Quando"}</span> ${dataBR(agendamento.data)} às ${escaparHTML(agendamento.hora)}</li>
        <li><span>${plano ? "Por mês" : "Valor"}</span> ${plano ? brlInt(plano.mensal) : brl(servico.preco)}</li>
    `;

    $("#confirmacao-whatsapp").href = linkZap(
        plano
            ? `Olá! Acabei de reservar a primeira visita do plano "${plano.nome}" na ${CONFIG.local}.\n\n` +
              `Nome: ${agendamento.nome}\n` +
              `Profissional: ${agendamento.barbeiro}\n` +
              `Primeira visita: ${dataBR(agendamento.data)} às ${agendamento.hora}\n\n` +
              `Podemos combinar o horário das próximas semanas?`
            : `Olá! Meu agendamento na ${CONFIG.local} foi realizado.\n\n` +
              `Nome: ${agendamento.nome}\n` +
              `Profissional: ${agendamento.barbeiro}\n` +
              `Serviço: ${servico.nome}\n` +
              `Data: ${dataBR(agendamento.data)}\n` +
              `Horário: ${agendamento.hora}`
    );
}


/* =====================================================
   CALENDÁRIO (arquivo .ics)
===================================================== */

function escaparICS(valor) {
    return String(valor || "")
        .replace(/\\/g, "\\\\")
        .replace(/;/g, "\\;")
        .replace(/,/g, "\\,")
        .replace(/\r?\n/g, "\\n");
}

function gerarCalendario() {
    const a = ultimoAgendamento;

    if (!a) {
        alert("Nenhum agendamento encontrado.");
        return;
    }

    const servico = servicoPorId(a.servicoId);
    if (!servico) return;

    const inicio = new Date(`${a.data}T${a.hora}:00`);
    const fim = new Date(inicio.getTime() + servico.duracao * 60000);

    const formatoICS = data => data.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

    const conteudo = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Bonafide Barbearia//Agendamento//PT-BR",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        `UID:${escaparICS(a.id)}@bonafidebarbearia`,
        `DTSTART:${formatoICS(inicio)}`,
        `DTEND:${formatoICS(fim)}`,
        `SUMMARY:${escaparICS(CONFIG.local + " - " + servico.nome)}`,
        `DESCRIPTION:${escaparICS("Profissional: " + a.barbeiro)}`,
        `LOCATION:${escaparICS(CONFIG.endereco)}`,
        "END:VEVENT",
        "END:VCALENDAR"
    ].join("\r\n");

    const url = URL.createObjectURL(new Blob([conteudo], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");

    link.href = url;
    link.download = "agendamento-bonafide.ics";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Um botão só: o site detecta o aparelho.
// iPhone, iPad e Mac -> arquivo .ics (abre o app Calendário)
// Android e outros   -> Google Agenda já preenchido
const ehApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

function abrirCalendario() {
    const a = ultimoAgendamento;
    const servico = a && servicoPorId(a.servicoId);
    if (!a || !servico) return;

    if (ehApple) {
        gerarCalendario();
        return;
    }

    const inicio = new Date(`${a.data}T${a.hora}:00`);
    const fim = new Date(inicio.getTime() + servico.duracao * 60000);
    const formato = data => data.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

    const parametros = new URLSearchParams({
        action: "TEMPLATE",
        text: `${CONFIG.local} - ${servico.nome}`,
        dates: `${formato(inicio)}/${formato(fim)}`,
        details: `Profissional: ${a.barbeiro}`,
        location: `${CONFIG.local}, ${CONFIG.endereco}`
    });

    window.open(`https://calendar.google.com/calendar/render?${parametros}`, "_blank", "noopener");
}

$("#cal-adicionar").addEventListener("click", abrirCalendario);
$("#cal-fallback").addEventListener("click", gerarCalendario);   // sempre baixa o arquivo .ics


/* =====================================================
   CANCELAMENTO PELO CLIENTE
===================================================== */

let cancelamentosEncontrados = [];

function mostrarMensagemCancelamento(mensagem, sucesso = false) {
    const aviso = $("#erro-cancelamento");
    aviso.textContent = mensagem;
    aviso.classList.toggle("ok", sucesso);
}

function buscarAgendamentosDoCliente(telefone) {
    return lerAgendamentos()
        .map((agendamento, indice) => ({ agendamento, indice }))
        .filter(item => apenasNumeros(item.agendamento.telefone) === telefone && agendamentoAtivo(item.agendamento));
}

function atualizarLinkCancelamento() {
    const seletor = $("#cancel-agendamento");
    const link = $("#cancelar-whatsapp");
    if (!seletor || !link) return;

    const indice = Number(seletor.value);
    const item = cancelamentosEncontrados.find(registro => registro.indice === indice);

    if (!item) {
        link.href = linkZap("Olá! Gostaria de solicitar o cancelamento de um agendamento.");
        return;
    }

    const a = item.agendamento;
    const servico = servicoPorId(a.servicoId);

    link.href = linkZap(
        `Olá! Gostaria de solicitar o cancelamento do meu agendamento.\n\n` +
        `Nome: ${a.nome}\n` +
        `Profissional: ${a.barbeiro}\n` +
        `Serviço: ${servico ? servico.nome : "Não informado"}\n` +
        `Data: ${dataBR(a.data)}\n` +
        `Horário: ${a.hora}`
    );
}

function atualizarListaCancelamentos() {
    const resultado = $("#resultado-cancelamento");
    const seletor = $("#cancel-agendamento");

    seletor.innerHTML = "";

    if (!cancelamentosEncontrados.length) {
        resultado.hidden = true;
        return;
    }

    cancelamentosEncontrados.forEach(item => {
        const a = item.agendamento;
        const servico = servicoPorId(a.servicoId);

        const opcao = document.createElement("option");
        opcao.value = String(item.indice);
        opcao.textContent = `${dataBR(a.data)} às ${a.hora} — ${servico ? servico.nome : "Serviço"} — ${a.barbeiro}`;

        seletor.appendChild(opcao);
    });

    resultado.hidden = false;
    atualizarLinkCancelamento();
}

$("#form-cancelamento").addEventListener("submit", evento => {
    evento.preventDefault();
    mostrarMensagemCancelamento("");

    const telefone = apenasNumeros($("#cancel-telefone").value);

    if (!telefoneValido(telefone)) {
        $("#resultado-cancelamento").hidden = true;
        mostrarMensagemCancelamento("Informe um WhatsApp válido com DDD.");
        return;
    }

    cancelamentosEncontrados = buscarAgendamentosDoCliente(telefone);

    if (!cancelamentosEncontrados.length) {
        $("#resultado-cancelamento").hidden = true;
        mostrarMensagemCancelamento("Não encontramos agendamentos ativos com esse WhatsApp neste navegador.");
        return;
    }

    atualizarListaCancelamentos();
    mostrarMensagemCancelamento(`Encontramos ${cancelamentosEncontrados.length} agendamento(s).`, true);
});

$("#cancel-agendamento").addEventListener("change", atualizarLinkCancelamento);

$("#cancelar-site").addEventListener("click", () => {
    const indice = Number($("#cancel-agendamento").value);
    const telefone = apenasNumeros($("#cancel-telefone").value);

    const lista = lerAgendamentos();
    const a = lista[indice];

    if (!a || !agendamentoAtivo(a)) {
        mostrarMensagemCancelamento("Esse agendamento não está mais disponível para cancelamento.");
        return;
    }

    if (apenasNumeros(a.telefone) !== telefone) {
        mostrarMensagemCancelamento("O telefone informado não corresponde ao agendamento.");
        return;
    }

    if (!confirm(`Deseja realmente cancelar o agendamento de ${dataBR(a.data)} às ${a.hora}?`)) return;

    lista[indice] = { ...a, status: "cancelado", canceladoEm: new Date().toISOString() };

    if (!gravarAgendamentos(lista)) {
        mostrarMensagemCancelamento("Não foi possível registrar o cancelamento.");
        return;
    }

    cancelamentosEncontrados = buscarAgendamentosDoCliente(telefone);
    atualizarListaCancelamentos();

    mostrarMensagemCancelamento("Agendamento cancelado com sucesso!", true);
});

$("#cancelar-whatsapp").href = linkZap("Olá! Gostaria de solicitar o cancelamento de um agendamento.");


/* =====================================================
   ÁREA DO BARBEIRO
===================================================== */

const painel = $("#painel");

$("#abrir-painel").addEventListener("click", () => {
    $("#painel-login").hidden = false;
    $("#painel-agenda").hidden = true;
    $("#pin").value = "";
    $("#pin-erro").textContent = "";

    painel.showModal();
});

$("#painel-fechar").addEventListener("click", () => painel.close());
painel.addEventListener("click", evento => { if (evento.target === painel) painel.close(); });

$("#painel-login").addEventListener("submit", evento => {
    evento.preventDefault();

    if ($("#pin").value !== CONFIG.pinPainel) {
        $("#pin-erro").textContent = "Senha incorreta.";
        return;
    }

    $("#painel-login").hidden = true;
    $("#painel-agenda").hidden = false;

    $("#agenda-data").value = isoData(new Date());

    $("#agenda-barbeiro").innerHTML =
        '<option value="">Todos os barbeiros</option>' +
        CONFIG.barbeiros.map(b => `<option value="${escaparHTML(b.nome)}">${escaparHTML(b.nome)}</option>`).join("");

    renderPainel();
});

function renderEsperaPainel() {
    const data = $("#agenda-data").value;

    const fila = lerEspera()
        .filter(e => e.status === "aguardando" && e.data === data)
        .sort((a, b) => String(a.criadoEm).localeCompare(String(b.criadoEm)));

    $("#espera-titulo").textContent = `Lista de espera (${fila.length})`;

    if (!fila.length) {
        $("#espera-lista").innerHTML = "<li>Ninguém na lista de espera neste dia.</li>";
        return;
    }

    $("#espera-lista").innerHTML = fila.map((e, i) => {
        const servico = servicoPorId(e.servicoId);
        const fone = e.telefone.length <= 11 ? "55" + e.telefone : e.telefone;

        const mensagem =
            `Olá, ${e.nome}! Surgiu um horário na ${CONFIG.local} para ${dataBR(e.data)}` +
            `${servico ? " (" + servico.nome + ")" : ""}.\n` +
            `Quer agendar? Responda aqui ou reserve pelo nosso site.`;

        return `
            <li>
                <strong>${i + 1}º — ${escaparHTML(e.nome)}</strong><br>
                ${escaparHTML(servico ? servico.nome : "Serviço")}<br>
                ${escaparHTML(formatarTelefone(e.telefone))}<br>
                <a class="btn-ghost painel-zap" href="https://wa.me/${fone}?text=${encodeURIComponent(mensagem)}" target="_blank" rel="noopener">
                    Avisar no WhatsApp
                </a>
                <button type="button" class="btn cancelar-reserva-painel" data-espera-id="${escaparHTML(e.id)}">
                    Remover
                </button>
            </li>
        `;
    }).join("");
}

$("#espera-lista").addEventListener("click", evento => {
    const botao = evento.target.closest("[data-espera-id]");
    if (!botao) return;

    if (!confirm("Remover esta pessoa da lista de espera?")) return;

    gravarEspera(lerEspera().filter(e => e.id !== botao.dataset.esperaId));
    renderEsperaPainel();
});

function renderPainel() {
    renderEsperaPainel();

    const data = $("#agenda-data").value;
    const barbeiro = $("#agenda-barbeiro").value;

    const lista = lerAgendamentos()
        .filter(a => a.data === data && agendamentoAtivo(a) && (!barbeiro || a.barbeiro === barbeiro))
        .sort((a, b) => paraMin(a.hora) - paraMin(b.hora));

    $("#agenda-resumo").textContent = `${lista.length} agendamento(s) encontrado(s).`;

    const container = $("#agenda-lista");

    if (!lista.length) {
        container.innerHTML = "<li>Nenhum agendamento ativo para esta data.</li>";
        return;
    }

    container.innerHTML = lista.map(a => {
        const servico = servicoPorId(a.servicoId);
        const fone = a.telefone.length <= 11 ? "55" + a.telefone : a.telefone;

        const mensagem =
            `Olá, ${a.nome}! Seu horário na ${CONFIG.local} está confirmado:\n` +
            `${servico ? servico.nome : "Atendimento"} com ${a.barbeiro}\n` +
            `${dataBR(a.data)} às ${a.hora}\n` +
            `Endereço: ${CONFIG.endereco}\nTe esperamos!`;

        return `
            <li class="agenda-item">
                <strong>${escaparHTML(a.hora)} — ${escaparHTML(a.nome)}</strong>${a.planoId ? '<span class="marca-plano">Assinante</span>' : ""}<br>
                ${escaparHTML(a.barbeiro)} | ${escaparHTML(servico ? servico.nome : "Serviço")}<br>
                ${escaparHTML(a.telefone)}<br>
                <a class="btn-ghost painel-zap" href="https://wa.me/${fone}?text=${encodeURIComponent(mensagem)}" target="_blank" rel="noopener">
                    Confirmar no WhatsApp
                </a>
                <button type="button" class="btn cancelar-reserva-painel" data-id="${escaparHTML(a.id)}">
                    Cancelar reserva
                </button>
            </li>
        `;
    }).join("");
}

$("#agenda-lista").addEventListener("click", evento => {
    const botao = evento.target.closest(".cancelar-reserva-painel");
    if (!botao) return;

    const lista = lerAgendamentos();
    const indice = lista.findIndex(a => a.id === botao.dataset.id);

    if (indice === -1) {
        alert("Não foi possível localizar essa reserva.");
        renderPainel();
        return;
    }

    const agendamento = lista[indice];

    if (!agendamentoAtivo(agendamento)) {
        alert("Essa reserva já foi cancelada.");
        renderPainel();
        return;
    }

    const confirmar = confirm(
        `Deseja cancelar esta reserva?\n\n` +
        `Cliente: ${agendamento.nome}\n` +
        `Profissional: ${agendamento.barbeiro}\n` +
        `Data: ${dataBR(agendamento.data)}\n` +
        `Horário: ${agendamento.hora}`
    );

    if (!confirmar) return;

    lista[indice] = {
        ...agendamento,
        status: "cancelado",
        canceladoEm: new Date().toISOString(),
        canceladoPor: "barbeiro"
    };

    if (!gravarAgendamentos(lista)) {
        alert("Erro ao salvar o cancelamento. Tente novamente.");
        return;
    }

    renderPainel();

    // atualiza a consulta do cliente, se estiver aberta
    const telefone = apenasNumeros(agendamento.telefone);

    if (apenasNumeros($("#cancel-telefone").value) === telefone) {
        cancelamentosEncontrados = buscarAgendamentosDoCliente(telefone);
        atualizarListaCancelamentos();
    }

    const naFila = lerEspera().filter(e => e.status === "aguardando" && e.data === agendamento.data).length;

    alert(
        "Reserva cancelada com sucesso!\n\nO horário foi liberado na agenda deste navegador." +
        (naFila ? `\n\nHá ${naFila} pessoa(s) na lista de espera para este dia. Veja abaixo da agenda e avise pelo WhatsApp.` : "")
    );
});

$("#agenda-data").addEventListener("change", renderPainel);
$("#agenda-barbeiro").addEventListener("change", renderPainel);


/* =====================================================
   BOTÃO FIXO "AGENDAR" NO CELULAR
   (aparece depois da tela inicial; some no rodapé e no agendamento)
===================================================== */

const botaoFixo = $(".cta-fixo");

if (botaoFixo && "IntersectionObserver" in window) {
    let heroVisivel = true;
    let rodapeVisivel = false;

    const atualizarBotaoFixo = () => botaoFixo.classList.toggle(
        "visivel",
        !heroVisivel && !rodapeVisivel && !document.body.classList.contains("em-agendar")
    );

    new IntersectionObserver(entradas => { heroVisivel = entradas[0].isIntersecting; atualizarBotaoFixo(); })
        .observe($("#inicio"));

    new IntersectionObserver(entradas => { rodapeVisivel = entradas[0].isIntersecting; atualizarBotaoFixo(); })
        .observe($("#contato"));

    window.addEventListener("hashchange", () => setTimeout(atualizarBotaoFixo, 0));
}


/* =====================================================
   INICIALIZAÇÃO
===================================================== */

iniciarHero();
renderCamisas();
renderPerfis();
renderTabelaPrecos();
renderPlanos();
renderBarbeiros();
rota();
