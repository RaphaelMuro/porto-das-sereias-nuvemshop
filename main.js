{
  const $ = (s, p = document) => p.querySelector(s);
  const produtos = JSON.parse($("#produtos").textContent);
  const porId = Object.fromEntries(produtos.map((p) => [p.id, p]));
  const tipos = {
    maio: "Maiôs",
    biquini: "Biquínis",
    croche: "Crochê",
    saida: "Saídas",
    fitness: "Fitness",
    masculino: "Masculino",
  };
  const tela = $("#tela");
  const carrinho = $("#carrinho");
  const chave = "porto-nuvemshop-carrinho";
  const real = (v) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  let itens = [];
  try {
    itens = JSON.parse(localStorage.getItem(chave) ?? "[]").filter(
      (i) => porId[i.id],
    );
  } catch {
    itens = [];
  }

  const valores = (p) => `<span class="preco">${real(p.preco)}</span>
    <span class="menor">3x de ${real(p.preco / 3)} sem juros</span>
    <span class="menor">${real(p.preco * 0.95)} no Pix</span>`;
  const cartao = (p) => `<li><a href="#produto-${p.id}">
    <img src="${p.fotos[0][1]}" alt="${p.nome}" width="630" height="840" loading="lazy">
    ${p.fotos[1] ? `<img class="outra" src="${p.fotos[1][1]}" alt="" width="630" height="840" loading="lazy">` : ""}
    ${p.unica ? '<span class="selo">Peça única</span>' : ""}
    <span class="nome">${p.nome}</span>${valores(p)}</a>
    <a class="botao" href="#produto-${p.id}" aria-label="Comprar ${p.nome}" style="margin-bottom:0">Comprar</a></li>`;
  const vitrine = (lista) =>
    `<ul class="vitrine">${lista.map(cartao).join("")}</ul>`;

  const slides = [
    ["todos", "Moda praia do nosso ateliê", "Ver coleção", "praia.webp", true],
    ["croche", "Crochê feito à mão", "Ver crochê", "conchas.webp"],
    [
      "saida",
      "Saídas para usar de dois jeitos",
      "Ver saídas",
      "pareo-vestido.webp",
    ],
  ];
  let giro = 0;

  const inicio = () => {
    tela.innerHTML = `<section class="banner" aria-label="Destaques"><div class="trilho" tabindex="0">${slides
      .map(
        ([t, h, b, f, cheio]) =>
          `<a href="#${t}">${cheio ? `<img class="cheio" src="${f}" alt="">` : `<div class="pedaco"><img src="${f}" alt=""></div>`}<div class="texto"><h2>${h}</h2><span class="botao">${b}</span></div></a>`,
      )
      .join("")}</div>
      <button class="seta" type="button" data-passo="-1" aria-label="Banner anterior">‹</button>
      <button class="seta" type="button" data-passo="1" aria-label="Próximo banner">›</button></section>
      ${$("#beneficios").innerHTML}
      <section class="faixa"><div class="titulo"><h2>Compre por categoria</h2></div><div class="categorias">
      ${[
        ["maio", "square-preto"],
        ["biquini", "serena-verde"],
        ["croche", "croche-vestido"],
        ["saida", "saida-vestido"],
      ]
        .map(
          ([t, f]) =>
            `<a href="#${t}"><img src="${f}.webp" alt="" width="630" height="840">${tipos[t]}</a>`,
        )
        .join("")}</div></section>
      <section class="faixa"><div class="titulo"><h2>Destaques</h2><a href="#todos">Ver todos</a></div>${vitrine(produtos.slice(0, 8))}</section>
      <section class="dupla"><img src="cleia-marrom.webp" alt="Maiô Cléia marrom" loading="lazy"><div><h2>Maiô Cléia</h2><p>Decote meia-taça com aro, alta compressão e proteção UV50+. Em quatro cores.</p><a class="botao" href="#produto-maio-cleia">Comprar</a></div></section>
      <section class="faixa"><div class="titulo"><h2>Fitness e proteção UV</h2><a href="#fitness">Ver fitness</a></div>${vitrine(produtos.filter((p) => ["fitness", "masculino"].includes(p.tipo)))}</section>`;
    const trilho = $(".trilho");
    const mover = (passo) => {
      const atual = Math.round(trilho.scrollLeft / trilho.clientWidth);
      trilho.scrollTo({
        left:
          ((atual + passo + slides.length) % slides.length) *
          trilho.clientWidth,
        behavior: "smooth",
      });
    };
    for (const s of tela.querySelectorAll(".seta"))
      s.onclick = () => {
        clearInterval(giro);
        mover(Number(s.dataset.passo));
      };
    trilho.onkeydown = ({ key }) => {
      if (key === "ArrowRight") mover(1);
      if (key === "ArrowLeft") mover(-1);
    };
    trilho.onpointerdown = trilho.onfocusin = () => clearInterval(giro);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      giro = setInterval(() => mover(1), 6000);
  };

  const categoria = (titulo, lista) => {
    const cores = [
      ...new Set(
        lista
          .filter((p) => p.tipo !== "saida")
          .flatMap((p) => p.fotos.map(([c]) => c)),
      ),
    ].sort();
    tela.innerHTML = `<p class="migalhas"><a href="#inicio">Início</a> / <span></span></p>
      <section class="faixa" style="padding-top:12px"><div class="titulo"><h1 style="font-size:36px"></h1><div class="ferramentas">
      <label class="oculto" for="cor">Cor</label><select id="cor"><option value="">Todas as cores</option>${cores.map((c) => `<option>${c}</option>`).join("")}</select>
      <label class="oculto" for="ordem">Ordenar</label><select id="ordem"><option value="">Destaques</option><option value="1">Menor preço</option><option value="-1">Maior preço</option></select></div></div><div id="lista"></div></section>`;
    $(".migalhas span").textContent = titulo;
    $("h1", tela).textContent = titulo;
    const mostrar = () => {
      const cor = $("#cor").value;
      const ordem = Number($("#ordem").value);
      const achados = lista.filter(
        (p) => !cor || p.fotos.some(([c]) => c === cor),
      );
      if (ordem) achados.sort((a, b) => (a.preco - b.preco) * ordem);
      $("#lista").innerHTML = achados.length
        ? vitrine(achados)
        : '<p>Nada encontrado. <a href="#todos">Ver todos os produtos</a></p>';
    };
    $("#cor").onchange = $("#ordem").onchange = mostrar;
    mostrar();
  };

  const produto = (p) => {
    let opcao = 0;
    let tamanho = p.tamanhos.length === 1 ? p.tamanhos[0] : "";
    let quantia = 1;
    tela.innerHTML = `<p class="migalhas"><a href="#inicio">Início</a> / <a href="#${p.tipo}">${tipos[p.tipo]}</a> / ${p.nome}</p>
      <section class="produto"><div class="miniaturas">${p.fotos.map(([c, f], i) => `<button type="button" data-foto="${i}" aria-label="Ver ${c}"><img src="${f}" alt=""></button>`).join("")}</div>
      <img class="foto" alt=""><div class="compra"><h1>${p.nome}</h1><div style="display:grid">${valores(p)}</div>
      <fieldset class="opcao"><legend>${p.tipo === "saida" && p.fotos[1] ? "Foto" : "Cor"}: <b id="nome-cor"></b></legend>${p.fotos[1] ? `<div>${p.fotos.map(([c], i) => `<button type="button" data-foto="${i}">${c}</button>`).join("")}</div>` : ""}</fieldset>
      <fieldset class="opcao"><legend>Tamanho</legend><div>${p.tamanhos.map((t) => `<button type="button" data-tam="${t}" aria-pressed="${t === tamanho}">${t}</button>`).join("")}</div></fieldset>
      <div class="adicionar"><div class="quantia"><button type="button" data-q="-1" aria-label="Menos">−</button><output>1</output><button type="button" data-q="1" aria-label="Mais">+</button></div><button class="botao" type="button" id="comprar">Comprar</button></div>
      <p role="status" id="aviso"></p>
      <div class="frete"><strong>Meios de envio</strong><form><label class="oculto" for="cep">CEP</label><input id="cep" inputmode="numeric" maxlength="9" placeholder="Seu CEP" autocomplete="off"><button class="botao vazado" type="submit">Calcular</button></form><div role="status" id="opcoes-frete"></div></div>
      <div><p>${p.texto}</p><ul>${p.ficha.map((f) => `<li>${f}</li>`).join("")}</ul></div></div></section>
      <section class="faixa"><div class="titulo"><h2>Produtos similares</h2></div>${vitrine([...produtos.filter((o) => o !== p && o.tipo === p.tipo), ...produtos.filter((o) => o.tipo !== p.tipo)].slice(0, 4))}</section>`;
    const pintar = () => {
      $(".foto").src = p.fotos[opcao][1];
      $(".foto").alt = `${p.nome}, ${p.fotos[opcao][0]}`;
      $("#nome-cor").textContent = p.fotos[opcao][0];
      for (const b of tela.querySelectorAll("[data-foto]"))
        b.setAttribute("aria-pressed", Number(b.dataset.foto) === opcao);
      for (const b of tela.querySelectorAll("[data-tam]"))
        b.setAttribute("aria-pressed", b.dataset.tam === tamanho);
      $(".quantia output", tela).textContent = quantia;
    };
    $(".produto").onclick = ({ target }) => {
      const b = target.closest("button");
      if (!b) return;
      if (b.dataset.foto) opcao = Number(b.dataset.foto);
      if (b.dataset.tam) {
        tamanho = b.dataset.tam;
        $("#aviso").textContent = "";
      }
      if (b.dataset.q)
        quantia = Math.min(
          p.unica ? 1 : 9,
          Math.max(1, quantia + Number(b.dataset.q)),
        );
      pintar();
      if (b.id !== "comprar") return;
      if (!tamanho) {
        $("#aviso").textContent = "Escolha um tamanho.";
        return;
      }
      const cor = p.tipo === "saida" && p.fotos[1] ? "" : p.fotos[opcao][0];
      const igual = itens.find(
        (i) => i.id === p.id && i.cor === cor && i.tamanho === tamanho,
      );
      if (igual) igual.q = Math.min(p.unica ? 1 : 9, igual.q + quantia);
      else
        itens.push({
          id: p.id,
          cor,
          tamanho,
          q: quantia,
          foto: p.fotos[opcao][1],
        });
      guardar();
      carrinho.showModal();
    };
    $("#cep").oninput = ({ target }) => {
      const n = target.value.replace(/\D/g, "").slice(0, 8);
      target.value = n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
    };
    $(".frete form").onsubmit = (e) => {
      e.preventDefault();
      $("#opcoes-frete").innerHTML =
        $("#cep").value.length === 9
          ? [
              ["Retirar no Divishop", "Grátis"],
              ["Entrega econômica, 7 dias úteis", "R$ 24,90"],
              ["Entrega expressa, 3 dias úteis", "R$ 39,90"],
            ]
              .map(
                ([a, b]) =>
                  `<div class="linha"><span>${a}</span><b>${b}</b></div>`,
              )
              .join("") + '<span class="menor">Valores de exemplo.</span>'
          : "Digite os 8 números do CEP.";
    };
    pintar();
  };

  const soma = () => itens.reduce((s, i) => s + porId[i.id].preco * i.q, 0);
  const finalizar = () => {
    tela.innerHTML = `<section class="finalizar"><h1>Finalizar compra</h1><ol class="etapas">
      <li><strong>Contato</strong>A cliente informa e-mail e telefone.</li>
      <li><strong>Entrega</strong>Informa o endereço ou escolhe retirar no Divishop.</li>
      <li><strong>Pagamento</strong>Paga com Pix, cartão ou boleto, sem sair da loja.</li>
      <li><strong>Confirmação</strong>O pedido chega ao painel da loja, para separar e enviar.</li></ol>
      <div class="nota"><h2 style="font-size:24px">Resumo</h2>${itens.map((i) => `<div class="linha"><span>${i.q}x ${porId[i.id].nome}</span><b>${real(porId[i.id].preco * i.q)}</b></div>`).join("") || "<p>Carrinho vazio.</p>"}<div class="linha"><b>Subtotal</b><b>${real(soma())}</b></div><p class="menor">Simulação: nenhum dado é pedido e nada é cobrado.</p></div></section>`;
  };

  const guardar = () => {
    try {
      localStorage.setItem(chave, JSON.stringify(itens));
    } catch {}
    $(".quantos").textContent = itens.reduce((s, i) => s + i.q, 0);
    $("#itens").innerHTML = itens.length
      ? itens
          .map(
            (
              i,
              n,
            ) => `<div class="item"><img src="${porId[i.id].fotos.some(([, f]) => f === i.foto) ? i.foto : porId[i.id].fotos[0][1]}" alt=""><div>${porId[i.id].nome}<br><span class="menor" data-det="${n}"></span>
      <div class="quantia"><button type="button" data-n="${n}" data-q="-1" aria-label="Menos">−</button><output>${Number(i.q)}</output><button type="button" data-n="${n}" data-q="1" aria-label="Mais">+</button></div></div>
      <div><b>${real(porId[i.id].preco * i.q)}</b><button class="tirar" type="button" data-n="${n}">Excluir</button></div></div>`,
          )
          .join("")
      : "<p>O carrinho está vazio.</p>";
    for (const d of carrinho.querySelectorAll("[data-det]")) {
      const { cor, tamanho } = itens[d.dataset.det];
      d.textContent = [cor, `Tamanho ${tamanho}`].filter(Boolean).join(", ");
    }
    $("#resumo").innerHTML = itens.length
      ? `<div class="linha total"><span>Subtotal</span><span>${real(soma())}</span></div><span class="menor">Ou ${real(soma() * 0.95)} no Pix</span><a class="botao" href="#finalizar">Iniciar compra</a><button class="botao vazado fechar-carrinho" type="button">Ver mais produtos</button>`
      : "";
  };

  carrinho.onclick = ({ target }) => {
    const b = target.closest("button,a");
    if (target === carrinho || b?.matches(".fechar,.fechar-carrinho,a"))
      return carrinho.close();
    if (!b?.dataset.n) return;
    const i = itens[b.dataset.n];
    if (b.matches(".tirar")) itens.splice(b.dataset.n, 1);
    else
      i.q = Math.min(
        porId[i.id].unica ? 1 : 9,
        Math.max(1, i.q + Number(b.dataset.q)),
      );
    guardar();
  };
  $("#abrir-carrinho").onclick = () => carrinho.showModal();

  const menu = $("#menu");
  const abrirMenu = (sim) => {
    menu.classList.toggle("aberto", sim);
    $("#abrir-menu").setAttribute("aria-expanded", sim);
  };
  $("#abrir-menu").onclick = () => abrirMenu(!menu.matches(".aberto"));

  const simples = (t) =>
    t
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  $("#busca").onsubmit = (e) => {
    e.preventDefault();
    const t = $("#termo").value.trim();
    if (!t) return;
    clearInterval(giro);
    categoria(
      `Busca: ${t}`,
      produtos.filter((p) =>
        simples(
          [p.nome, tipos[p.tipo], p.texto, ...p.fotos.map(([c]) => c)].join(
            " ",
          ),
        ).includes(simples(t)),
      ),
    );
    scrollTo(0, 0);
  };
  $("#cadastro").onsubmit = (e) => {
    e.preventDefault();
    e.target.reset();
    $("#cadastro p").textContent = "Simulação: o e-mail não foi enviado.";
  };

  const abrir = () => {
    clearInterval(giro);
    abrirMenu(false);
    const rota = location.hash.slice(1);
    const p = porId[rota.replace(/^produto-/, "")];
    if (rota.startsWith("produto-") && p) produto(p);
    else if (tipos[rota])
      categoria(
        tipos[rota],
        produtos.filter((x) => x.tipo === rota),
      );
    else if (rota === "todos") categoria("Todos os produtos", [...produtos]);
    else if (rota === "finalizar") finalizar();
    else inicio();
    for (const a of menu.children)
      a.toggleAttribute("aria-current", a.hash === `#${rota}`);
    scrollTo(0, 0);
  };
  addEventListener("hashchange", abrir);
  guardar();
  abrir();
}
