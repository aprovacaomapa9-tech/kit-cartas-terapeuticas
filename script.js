/* =====================================================================
   VARIÁVEIS EDITÁVEIS: altere só este bloco.
   ---------------------------------------------------------------------
   CHECKOUT_URL        Link do checkout (Hotmart, Kiwify, Eduzz etc.).
                       Usado só no botão da oferta e no botão final.
   PRECO               Preço final, em número (use ponto: 19.90).
   PRECO_PARCELADO     Texto do parcelamento, ex.: "ou 2x de R$ 10,45".
                       Deixe "" para esconder a linha.
   VALORES_REFERENCIA  Valor de referência de cada item, usado na
                       ancoragem da oferta. O total é somado sozinho.
   DIAS_GARANTIA       Número de dias da garantia.
   MOSTRAR_DEPOIMENTOS true para exibir a seção de depoimentos
                       (preencha os depoimentos reais no index.html).
   PRAZO_OFERTA        Data e hora reais do fim da oferta, no formato
                       "2026-12-31T23:59:00-03:00". Deixe "" para não
                       mostrar contador. O contador nunca reinicia:
                       depois da data, ele simplesmente some.
   CRIADOR_NOME        Nome que assina a seção "Por que este kit existe".
   CRIADOR_REGISTRO    Profissão e registro, ex.: "Psicóloga · CRP 06/123456".
   ===================================================================== */
const CONFIG = {
  CHECKOUT_URL: "https://pay.wiapy.com/9JpM9MAb2NV",
  PRECO: 19.90,
  PRECO_PARCELADO: "",
  VALORES_REFERENCIA: {
    kit: 67,      // 7 baralhos + guia de impressão
    bonus1: 37,   // Guia de Uso Terapêutico
    bonus2: 47,   // 15 Técnicas Criativas
    bonus3: 27    // Caderno de Integração
  },
  DIAS_GARANTIA: 7,
  MOSTRAR_DEPOIMENTOS: false,
  PRAZO_OFERTA: "",
  CRIADOR_NOME: "[Nome de quem criou]",
  CRIADOR_REGISTRO: "[Profissão · Registro profissional]"
};
/* ===================== fim das variáveis editáveis ==================== */

(function () {
  "use strict";

  const brl = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const setText = (sel, value) => $$(sel).forEach((el) => { el.textContent = value; });

  // Preço, valores de referência, garantia, criador e ano
  setText("[data-preco]", brl(CONFIG.PRECO));
  const ref = CONFIG.VALORES_REFERENCIA;
  const total = Object.values(ref).reduce((a, b) => a + Number(b || 0), 0);
  Object.keys(ref).forEach((k) => setText(`[data-ref="${k}"]`, brl(Number(ref[k]))));
  setText('[data-ref="total"]', brl(total));
  setText("[data-dias]", String(CONFIG.DIAS_GARANTIA));
  setText("[data-criador-nome]", CONFIG.CRIADOR_NOME);
  setText("[data-criador-registro]", CONFIG.CRIADOR_REGISTRO);
  setText("[data-ano]", String(new Date().getFullYear()));

  $$("[data-parcelado]").forEach((el) => {
    if (CONFIG.PRECO_PARCELADO) { el.textContent = CONFIG.PRECO_PARCELADO; el.hidden = false; }
  });

  // Depoimentos
  const depo = document.getElementById("depoimentos");
  if (depo && CONFIG.MOSTRAR_DEPOIMENTOS) depo.hidden = false;

  // Links de checkout + evento InitiateCheckout do Pixel do Meta
  $$(".js-checkout").forEach((a) => {
    a.href = CONFIG.CHECKOUT_URL;
    a.addEventListener("click", () => {
      if (typeof window.fbq === "function") {
        window.fbq("track", "InitiateCheckout", { value: CONFIG.PRECO, currency: "BRL" });
      }
    });
  });

  // Contador honesto: só aparece com uma data real e futura
  const prazo = CONFIG.PRAZO_OFERTA ? new Date(CONFIG.PRAZO_OFERTA) : null;
  if (prazo && !isNaN(prazo) && prazo > new Date()) {
    const boxes = $$("[data-countdown]");
    const label = prazo.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).replace(",", " às");
    setText("[data-prazo-texto]", label);
    boxes.forEach((b) => { b.hidden = false; });
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const diff = prazo - new Date();
      if (diff <= 0) { boxes.forEach((b) => { b.hidden = true; }); clearInterval(timer); return; }
      const s = Math.floor(diff / 1000);
      setText('[data-cd="d"]', pad(Math.floor(s / 86400)));
      setText('[data-cd="h"]', pad(Math.floor((s % 86400) / 3600)));
      setText('[data-cd="m"]', pad(Math.floor((s % 3600) / 60)));
      setText('[data-cd="s"]', pad(s % 60));
    };
    const timer = setInterval(tick, 1000);
    tick();
  }

  // Botão fixo no celular: aparece depois do hero e some quando a oferta está visível
  const sticky = document.getElementById("sticky-cta");
  const heroEnd = document.getElementById("hero-end");
  const oferta = document.getElementById("oferta");
  if (sticky && heroEnd && oferta && "IntersectionObserver" in window) {
    let pastHero = false;
    let offerVisible = false;
    const stickyLink = sticky.querySelector("a");
    const update = () => {
      const show = pastHero && !offerVisible;
      sticky.classList.toggle("is-visible", show);
      sticky.setAttribute("aria-hidden", show ? "false" : "true");
      stickyLink.tabIndex = show ? 0 : -1;
      document.body.classList.toggle("has-sticky", show);
    };
    new IntersectionObserver(([e]) => {
      pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
      update();
    }).observe(heroEnd);
    new IntersectionObserver(([e]) => {
      offerVisible = e.isIntersecting;
      update();
    }, { threshold: 0.15 }).observe(oferta);
  }

  // Botões que levam à oferta: param com o botão de compra no centro da tela,
  // com o preço logo acima (sem JS, o link #oferta continua funcionando).
  const buyBtn = document.querySelector("#oferta .js-checkout");
  if (buyBtn) {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll('a[href="#oferta"]').forEach((a) => {
      a.addEventListener("click", (ev) => {
        ev.preventDefault();
        buyBtn.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
        buyBtn.focus({ preventScroll: true });
        if (history.replaceState) history.replaceState(null, "", "#oferta");
      });
    });
  }
})();
