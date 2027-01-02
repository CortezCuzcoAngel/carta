/* ===== Carta virtual de Sumaq Wasi =====
   Los platos, precios y fotos están en js/platos.js.
   Aquí solo se decide qué secciones van juntas y cómo se dibujan. */
(function () {
  "use strict";

  // Orden de la carta. Cada bloque usa una o dos categorías de platos.js
  const HOJAS = [
    ["cuy", "Nuestro", "Cuy", "Cuy"],
    ["columnas", "Platos", "Típicos", "Platos_Tipicos"],
    ["columnas", "Platos", "A la carta", "Platos_a_la_carta"],
    [
      "recuadro",
      "",
      "Para acompañar o comer ligero",
      "Guarniciones:Guarniciones",
      "Dietas:Dietas",
    ],
    ["foto", "Buenos días", "Desayunos", "Desayunos"],
    [
      "recuadro",
      "",
      "Acompaña tu desayuno",
      "Bebidas_Calientes:Bebidas calientes",
      "Adicionales:Adicionales",
    ],
    ["franja", "", "Sánguches", "Sanduiches"],
    ["columnas", "Calientitos", "Caldos", "Caldos"],
    ["franja", "", "Entradas", "Entradas"],
    ["columnas", "Frescos", "Ceviches", "Ceviches"],
    ["franja", "", "Crocantes", "Chicharron", "Jalea"],
    ["columnas", "Parihuelas", "Y arroces", "Parihuelas", "Mariscos"],
    ["columnas", "Naturales", "Jugos y batidos", "Jugos", "Batidos"],
    ["recuadro", "", "Bebidas frías", "Bebidas_frias"],
    ["franja", "", "Postres", "Postres"],
    ["columnas", "Para brindar", "Tragos", "Tragos"],
    ["marcas", "Bien heladas", "Cervezas", "Cervezas"],
    ["marcas", "Para la sed", "Aguas y gaseosas", "Aguas_y_gaseosas"],
    ["franja", "", "Vinos y espumantes", "Vinos", "Espumantes"],
    ["columnas", "Piscos", "Y whisky", "Piscos", "Whisky"],
  ];

  const $ = (s) => document.querySelector(s);
  const esc = (t) =>
    String(t == null ? "" : t).replace(
      /[&<>"']/g,
      (c) => "&#" + c.charCodeAt(0) + ";",
    );
  const norm = (t) =>
    String(t)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  // Evita que "650 ml" o "1 Litro" se partan en dos líneas
  const nom = (t) => esc(t).replace(/(\d) (ml|litro|años)/gi, "$1&nbsp;$2");
  const enlace = (u) => (/^https?:\/\//i.test(u || "") ? u : "");

  let platos = [],
    fotos = {},
    negocio = {};

  const de = (cat) => platos.filter((p) => p.cat === cat);
  const monto = (p) =>
    `<em><sup>S/</sup>${esc(String(p).replace(/^\s*S\/\s*/i, ""))}</em>`;
  const plato = (p) =>
    `<div class="plato" id="p${p.id}">${p.etiqueta ? `<u>${esc(p.etiqueta)}</u>` : ""}<b>${nom(p.nombre)}</b>${monto(p.precio)}${p.desc ? `<p>${esc(p.desc)}</p>` : ""}</div>`;
  const foto = (f, forma) =>
    f && f.img
      ? `<figure class="${forma || ""}"><div class="onda"><img src="${esc(f.img)}" alt="${esc(f.pie)}" loading="lazy"></div><figcaption>${esc(f.pie)}</figcaption></figure>`
      : "";
  const titulo = (a, b) =>
    `<header class="titulo"><i></i><h2>${a ? `<span>${esc(a)}</span>` : ""}${esc(b)}</h2><i></i></header>`;
  const mitades = (l) => [
    l.slice(0, Math.ceil(l.length / 2)),
    l.slice(Math.ceil(l.length / 2)),
  ];
  const fotosDe = (cats) => cats.flatMap((c) => fotos[c] || []);

  const DIBUJO = {
    columnas(a, b, cats) {
      const [x, y] = cats.length > 1 ? cats.map(de) : mitades(de(cats[0]));
      const fs = fotosDe(cats);
      const una = fs.length === 1 ? foto(fs[0], "baja") : "";
      return (
        titulo(a, b) +
        `<div class="cols"><div>${x.map(plato).join("")}</div><div>${y.map(plato).join("")}${una}</div></div>` +
        (fs.length > 1
          ? `<div class="tira">${fs
              .slice(0, 2)
              .map((f) => foto(f))
              .join("")}</div>`
          : "")
      );
    },
    foto(a, b, cats) {
      return (
        titulo(a, b) +
        `<div class="dos"><div>${de(cats[0]).map(plato).join("")}</div><div>${fotosDe(
          cats,
        )
          .map((f) => foto(f))
          .join("")}</div></div>`
      );
    },
    cuy(a, b, cats) {
      // Junta "1/4 Cuy Frito", "1/2 Cuy Frito" y "1 Cuy Frito" en un solo plato
      const grupos = new Map(),
        sueltos = [];
      for (const p of de(cats[0])) {
        const m = p.nombre.match(/^(1\/4|1\/2|1)\s+(.+)$/);
        if (!m) {
          sueltos.push(p);
          continue;
        }
        if (!grupos.has(m[2])) grupos.set(m[2], []);
        grupos
          .get(m[2])
          .push([{ "1/4": "¼", "1/2": "½", 1: "Entero" }[m[1]], p]);
      }
      const g = [...grupos].map(
        ([n, l]) =>
          `<div class="cuy" id="p${l[0][1].id}"><b>${esc(n)}</b>${l.map(([t, p]) => `<div><span>${t}</span>${monto(p.precio)}</div>`).join("")}</div><p class="nota">${esc(l[0][1].desc)}</p>`,
      );
      return (
        titulo(a, b) +
        `<div class="dos"><div>${g.join("")}${sueltos.map(plato).join("")}</div><div>${fotosDe(
          cats,
        )
          .map((f) => foto(f))
          .join("")}</div></div>`
      );
    },
    franja(a, b, cats) {
      const fs = fotosDe(cats);
      return `<div class="franja${fs.length ? "" : " sola"}"><h2 class="lado">${esc(b)}</h2><div class="caja">${cats.flatMap(de).map(plato).join("")}</div>${fs.length ? `<div class="lat">${fs.map((f) => foto(f)).join("")}</div>` : ""}</div>`;
    },
    marcas(a, b, cats) {
      // Junta las cervezas de la misma marca
            const MARCAS = [
              "Cristal",
              "Pilsen Trujillo",
              "Pilsen Callao",
              "Cusqueña",
              "Corona",
              "Heineken",
              "Agua",
              "Inca Kola",
              "Coca Cola",
              "Fanta",
              "Sprite",
              "Frugos",
            ];
      const grupos = new Map();
      for (const p of de(cats[0])) {
        const marca =
          MARCAS.find((m) => p.nombre.startsWith(m)) ||
          p.nombre.split(/\s+\d/)[0];
        if (!grupos.has(marca)) grupos.set(marca, []);
        grupos
          .get(marca)
          .push([p.nombre.slice(marca.length).trim() || "Unidad", p]);
      }
      return (
        titulo(a, b) +
        `<div class="marcas">${[...grupos]
          .map(
            ([m, l]) =>
              `<div class="marca-c"><h3>${esc(m)}</h3>${l.map(([t, p]) => `<p id="p${p.id}"><span>${esc(t)}${p.desc ? `<small>${esc(p.desc)}</small>` : ""}</span>${monto(p.precio)}</p>`).join("")}</div>`,
          )
          .join("")}</div>`
      );
    },
    recuadro(a, b, cats) {
      const fila = (p) =>
        `<p id="p${p.id}"><span>${nom(p.nombre)}</span><strong>${esc(p.precio)}</strong></p>`;
      const g =
        cats.length > 1
          ? cats.map((c) => {
              const [k, t] = c.split(":");
              return `<div><h3>${esc(t)}</h3>${de(k).map(fila).join("")}</div>`;
            })
          : mitades(de(cats[0])).map(
              (l) => `<div>${l.map(fila).join("")}</div>`,
            );
      return `<div class="recuadro"><h2>${esc(b)}</h2><div>${g.join("")}</div></div>`;
    },
  };

  let indice = [];

  function dibujar(n, f, d) {
    negocio = n;
    fotos = f;
    platos = d.map(([cat, nombre, precio, , desc, etiqueta], id) => ({
      id,
      cat,
      nombre,
      precio,
      desc,
      etiqueta,
    }));
    const usadas = new Set(
      HOJAS.flatMap((h) => h.slice(3).map((c) => c.split(":")[0])),
    );
    // Una categoría nueva aparece sola al final, sin tocar este archivo
    const nuevas = [...new Set(platos.map((p) => p.cat))]
      .filter((c) => !usadas.has(c))
      .map((c) => ["columnas", "", c.replace(/_/g, " "), c]);
    const port = (fotos.Portada || [])[0];
    indice = [];
    let h = `<section class="portada"><i class="tejido"></i><img class="logo" src="images/carta/logo.webp" alt="${esc(negocio.nombre)}"><h1>Nuestra carta</h1><p>${esc(negocio.lema)}</p>${port ? `<div class="fuente"><img src="${esc(port.img)}" alt="${esc(port.pie)}"></div>` : ""}</section>`;
    [...HOJAS, ...nuevas].forEach(([tipo, a, b, ...cats], i) => {
      if (!cats.some((c) => de(c.split(":")[0]).length)) return;
      const nombre = /^y /i.test(b)
        ? `${a} ${b.toLowerCase()}`
        : tipo === "recuadro" && cats.length > 1
          ? cats
              .map((c) => c.split(":")[1])
              .join(" y ")
              .replace(/ y (.)/, (m) => m.toLowerCase())
          : a === "Platos"
            ? `Platos ${b.toLowerCase()}`
            : b;
      indice.push(["s" + i, nombre]);
      h += `<section id="s${i}" class="sec" data-cats="${esc(cats.map((c) => c.split(":")[0]).join(" "))}">${DIBUJO[tipo](a, b, cats)}</section>`;
    });
    const redes = [
      ["Facebook", "facebook"],
      ["Instagram", "instagram"],
      ["TikTok", "tiktok"],
      ["Cómo llegar", "mapa"],
    ]
      .filter(([, k]) => enlace(negocio[k]))
      .map(
        ([t, k]) =>
          `<a href="${esc(negocio[k])}" target="_blank" rel="noopener">${t}</a>`,
      );
    h += `<footer><p>Tomar bebidas alcohólicas en exceso es dañino.</p>${redes.length ? `<nav>${redes.join("")}</nav>` : ""}<i class="tejido"></i></footer>`;
    $("#carta").innerHTML = h;

    let num = String(negocio.whatsapp || "").replace(/\D/g, "");
    if (num.length === 9) num = "51" + num;
    $("#wsp").hidden = num.length < 10;
    $("#wsp").href =
      `https://wa.me/${num}?text=${encodeURIComponent(negocio.mensaje || "")}`;
    listar("");
  }

  // ----- Menú de secciones y buscador -----
  const menu = $("#menu");
  function listar(q) {
    q = norm(q.trim());
    const l = q
      ? platos
          .filter((p) => norm(p.nombre).includes(q))
          .slice(0, 40)
          .map((p) => ["p" + p.id, p.nombre, p.precio])
      : indice;
    $("#indice").innerHTML = l.length
      ? l
          .map(
            ([id, t, p]) =>
              `<button type="button" data-ir="${id}"><span>${esc(t)}</span>${p ? `<strong>${esc(p)}</strong>` : ""}</button>`,
          )
          .join("")
      : "<p>No encontramos ese plato. Prueba con otra palabra.</p>";
  }
  $("#abrir").addEventListener("click", () => {
    $("#buscar").value = "";
    listar("");
    menu.showModal();
  });
  $("#cerrar").addEventListener("click", () => menu.close());
  menu.addEventListener("click", (e) => {
    if (e.target === menu) menu.close();
  });
  $("#buscar").addEventListener("input", (e) => listar(e.target.value));
  $("#indice").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ir]");
    if (!b) return;
    menu.close();
    // Los cuyes agrupados comparten la ficha del primero
    const el =
      document.getElementById(b.dataset.ir) || document.getElementById("s0");
    el.scrollIntoView({ block: el.matches(".sec") ? "start" : "center" });
    if (!el.matches(".sec")) {
      el.classList.add("marca");
      setTimeout(() => el.classList.remove("marca"), 1800);
    }
  });

  dibujar(NEGOCIO, FOTOS, D);

  // Vista previa dentro de editar.html
  if (window.parent !== window)
    addEventListener("message", (e) => {
      if (e.source !== window.parent || !e.data || e.data.tipo !== "carta")
        return;
      const y = scrollY;
      dibujar(e.data.negocio, e.data.fotos, e.data.platos);
      const ir =
        e.data.ir &&
        [...document.querySelectorAll(".sec")].find((s) =>
          s.dataset.cats.split(" ").includes(e.data.ir),
        );
      if (ir) ir.scrollIntoView();
      else scrollTo(0, y);
    });
})();
