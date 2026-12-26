// A demonstração: telas do app, e o lugar em que se toca em cada uma (em % da tela).
const steps = [
  { say: "Este programa em Zig tem um erro. Toque em Rodar.", name: "Rodar", at: [69.2, 92.5, 27.6, 6] },
  { say: "O compilador recusou. Toque em Ir pro erro.", name: "Ir pro erro", at: [68.5, 72.5, 25.2, 5.4], terminal: true },
  { say: "A linha certa, com o motivo em português. Toque em Trocar por text.", name: "Trocar por text", at: [63.6, 39.7, 33.2, 5.4] },
  { say: "Consertado. Toque em Rodar de novo.", name: "Rodar", at: [69.2, 92.5, 27.6, 6] },
  { say: "Rodou. As telas são do app, e o compilador é de verdade. " },
];
const screens = document.querySelectorAll("[data-tela]");
const target = document.querySelector(".alvo");
const caption = document.querySelector(".passo");
let step = 0;

function show(next, moved) {
  step = next;
  const { say, name, at, terminal } = steps[step];
  screens.forEach((screen, i) => { screen.hidden = i !== step; });
  caption.textContent = say;
  target.hidden = !at;
  if (at) {
    const [left, top, width, height] = at;
    Object.assign(target.style, { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` });
    target.setAttribute("aria-label", name);
    target.classList.toggle("no-terminal", Boolean(terminal));
    // Recomeça o aviso no lugar novo.
    target.style.animation = "none";
    void target.offsetWidth;
    target.style.animation = "";
  } else {
    const again = document.createElement("button");
    again.type = "button";
    again.className = "recomeco";
    again.textContent = "Ver de novo";
    again.addEventListener("click", () => show(0, true));
    caption.append(again);
    if (moved) again.focus({ preventScroll: true });
    return;
  }
  if (moved) target.focus({ preventScroll: true });
}
target.addEventListener("click", () => show(step + 1, true));
show(0, false);

// A régua: conta as linhas de texto de cada parte do jeito que saíram nesta tela.
const parts = [...document.querySelectorAll("[data-parte]")];
const items = new Map([...document.querySelectorAll(".itens a")].map((a) => [a.hash.slice(1), a]));
const strip = document.querySelector(".itens");
function count() {
  for (const part of parts) {
    let lines = 0;
    for (const text of part.querySelectorAll("h1, h2, .texto > p, .abertura > p, li, tr, summary")) {
      lines += Math.max(1, Math.round(text.clientHeight / parseFloat(getComputedStyle(text).lineHeight))) || 1;
    }
    items.get(part.id).style.setProperty("--linhas", lines);
  }
  // Largura inteira, senão os tracinhos caem entre dois pixels e saem com grossuras diferentes.
  for (const item of items.values()) {
    item.style.width = "";
    item.style.width = `${Math.ceil(item.getBoundingClientRect().width)}px`;
  }
}
let current;
function follow() {
  const middle = innerHeight * 0.45;
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const now = atEnd ? parts.at(-1) : parts.findLast((p) => p.getBoundingClientRect().top <= middle) ?? parts[0];
  if (now === current) return;
  current = now;
  for (const [id, item] of items) {
    if (id === now.id) item.setAttribute("aria-current", "true");
    else item.removeAttribute("aria-current");
  }
  const item = items.get(now.id);
  strip.scrollTo({ left: item.offsetLeft - strip.clientWidth / 3, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
addEventListener("scroll", follow, { passive: true });
new ResizeObserver(() => { count(); follow(); }).observe(document.querySelector("main"));
document.fonts?.ready.then(count);

const pinned = document.querySelector(".regua .baixar");
const inPage = [...document.querySelectorAll("main .baixar")];
const seen = new Set();
const watch = new IntersectionObserver((entries) => {
  for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
  pinned.hidden = seen.size > 0;
}, { rootMargin: "0px 0px -64px" });
inPage.forEach((a) => watch.observe(a));

// A versão e o tamanho vêm da release publicada. Sem ela, o botão leva pra lista de versões.
const repo = "https://github.com/lucaas-d3v/.zenv-source";
fetch("https://api.github.com/repos/lucaas-d3v/.zenv-source/releases/latest")
  .then(async (reply) => {
    const labels = document.querySelectorAll(".versao:not(#versao-linux)");
    const linux = document.querySelector("#baixar-linux");
    const linuxLabel = document.querySelector("#versao-linux");
    if (reply.status === 404) {
      labels.forEach((l) => { l.textContent = "A primeira versão ainda não foi publicada."; });
      linuxLabel.textContent = "Ainda não foi publicada.";
      document.querySelectorAll(".baixar").forEach((a) => { a.href = `${repo}/releases`; });
      return;
    }
    if (!reply.ok) return;
    const release = await reply.json();
    const about = (file) => {
      const size = (file.size / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
      return `Versão ${release.tag_name.replace(/^v/, "")}, ${size} MB.`;
    };
    const find = (name) => release.assets.find((a) => a.name === name);
    const pack = find("zenv-linux-x86_64.tar.gz");
    if (pack) {
      linuxLabel.textContent = `${about(pack)} ${linuxLabel.textContent}`;
    } else {
      linux.href = `${repo}/releases`;
      linuxLabel.textContent = "Sai na próxima versão. A de agora é só para celular.";
    }
    const apk = find("zenv.apk");
    if (apk) labels.forEach((l) => { l.textContent = `${about(apk)} Android 9 ou mais novo, de 64\u00a0bits`; });
  })
  .catch(() => {});
