// Adds each project's full details to its page. Data comes from window.SHRIVASA (written by rebrand.mjs).
(() => {
  const { details, company, titles } = window.SHRIVASA;
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const block = (title, body) => el("div", { className: "sv-block" }, el("h2", { textContent: title }), body);
  const list = (items, className) => el("ul", { className }, ...items.map((t) => el("li", { textContent: t })));
  const link = (text, href) => el("a", { className: "sv-btn", textContent: text, href, target: href.startsWith("http") ? "_blank" : "", rel: "noopener" });

  function zoom(src, alt) {
    const d = el("dialog", { className: "sv-zoom" }, el("img", { src, alt }));
    d.addEventListener("click", () => d.close());
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    d.showModal();
  }

  function build(slug) {
    const d = details[slug], name = titles[slug], phone = d.phone || company.phone;
    const root = el("section", { id: "sv-details" });
    root.dataset.slug = slug;
    root.append(
      block("Project details", el("dl", {}, ...d.facts.map(([k, v]) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v }))))),
      block("Highlights", list(d.highlights, "sv-ticks")),
      block("Amenities", list(d.amenities, "sv-chips")),
      block("Photo gallery", el("div", { className: "sv-gallery" }, ...d.gallery.map((file, i) => {
        const src = `/brand/projects/${slug}/${file}`, alt = `${name}, photo ${i + 1}`;
        return el("button", { type: "button", onclick: () => zoom(src, alt) }, el("img", { src, alt, loading: "lazy" }));
      }))),
    );
    if (d.video) root.append(block("Video tour", el("iframe", { src: `https://www.youtube-nocookie.com/embed/${d.video}`, title: `${name} video tour`, allowFullscreen: true, loading: "lazy" })));
    if (d.faqs) root.append(block("Questions", el("div", {}, ...d.faqs.map(([q, a]) => el("details", {}, el("summary", { textContent: q }), el("p", { textContent: a }))))));
    root.append(block(`Enquire about ${name}`, el("div", { className: "sv-actions" },
      link(`Call ${phone}`, `tel:${phone.replace(/[^+\d]/g, "")}`),
      link("WhatsApp us", `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(`I am interested in ${name}`)}`),
      link("Email us", `mailto:${company.email}?subject=${encodeURIComponent(name)}`))));
    return root;
  }

  function apply() {
    const slug = location.pathname.match(/\/properties\/([^/]+)/)?.[1];
    const current = document.getElementById("sv-details");
    if (current && current.dataset.slug === slug && current.isConnected) return;
    current?.remove();
    // takes the place of the template's stock-photo gallery
    const anchor = document.querySelector('#main [data-framer-name="Property gallery"]');
    if (details[slug] && anchor) anchor.before(build(slug));
  }
  new MutationObserver(apply).observe(document.documentElement, { childList: true, subtree: true });
  apply();
})();
