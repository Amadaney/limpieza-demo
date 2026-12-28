// @ts-nocheck
// Solo para la demo: en vez de abrir un WhatsApp que no existe, muestra el mensaje
// tal como le llegaría al negocio. Para un cliente real, se quita (ver README).
const TEXTS = {
  "es": {
    "chat": "Así le llega al negocio",
    "chatNote": "Aquí no se envió nada: Brillo es un negocio ficticio. En tu web, el botón abre WhatsApp con este mensaje listo para tu número.",
    "who": "Cliente nuevo",
    "open": "Este botón abre un chat contigo",
    "openNote": "Brillo es un negocio ficticio. En tu web, lleva directo a tu WhatsApp.",
    "tel": "Este botón llama a tu número",
    "telNote": "Brillo es un negocio ficticio y el teléfono es de ejemplo. En tu web, marca directo al tuyo.",
    "mail": "Este botón te escribe un correo",
    "mailNote": "Brillo es un negocio ficticio. En tu web, el correo te llega a ti.",
    "info": "Esta web es una demo",
    "infoNote": "Brillo no existe. La hizo Linda Liu para mostrar cómo puede ser la web de una empresa de limpieza.",
    "gains": [
      "Tus clientes calculan su precio solos.",
      "Eligen cuartos, frecuencia y extras.",
      "El pedido te llega escrito a WhatsApp, con el total."
    ],
    "own": "Se adapta a tu empresa: nombre, colores, fotos, servicios, precios y tu WhatsApp.",
    "cta": "Quiero una para mi empresa",
    "back": "Seguir viendo la demo",
    "url": "https://linda-liu-portfolio.netlify.app/es/#contact"
  },
  "en": {
    "chat": "This is what the business gets",
    "chatNote": "Nothing was sent: Brillo is a fictional business. On your website, this button opens WhatsApp with the message ready for your number.",
    "who": "New client",
    "open": "This button opens a chat with you",
    "openNote": "Brillo is a fictional business. On your website, it goes straight to your WhatsApp.",
    "tel": "This button calls your number",
    "telNote": "Brillo is a fictional business and the phone is an example. On your website, it dials yours.",
    "mail": "This button sends you an email",
    "mailNote": "Brillo is a fictional business. On your website, the email comes to you.",
    "info": "This website is a demo",
    "infoNote": "Brillo is not real. Linda Liu made it to show what a website for a cleaning company can do.",
    "gains": [
      "Clients work out their own price.",
      "They choose rooms, frequency and extras.",
      "The request reaches your WhatsApp already written, with the total."
    ],
    "own": "It can be adapted to your business: name, colors, photos, services, prices and your WhatsApp.",
    "cta": "I want one for my business",
    "back": "Keep looking around",
    "url": "https://linda-liu-portfolio.netlify.app/#contact"
  }
};

const lang = document.documentElement.lang.slice(0, 2);
const t = TEXTS[lang] || TEXTS.es;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
let box;

function show(kind, message) {
  if (!box) {
    box = make('dialog', 'demo-box');
    box.setAttribute('aria-labelledby', 'demo-title');
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    document.body.append(box);
  }
  const inner = make('div', 'demo-in');
  const title = make('h2', 'demo-title', t[kind]);
  title.id = 'demo-title';
  title.tabIndex = -1;
  inner.append(title);
  if (message) {
    const chat = make('div', 'demo-chat');
    chat.append(make('p', 'demo-who', t.who), make('p', 'demo-msg', message));
    inner.append(chat);
  }
  inner.append(make('p', 'demo-note', t[kind + 'Note']));
  if (kind === 'info') {
    const list = make('ul', 'demo-gains');
    t.gains.forEach((g) => list.append(make('li', '', g)));
    inner.append(list);
  }
  inner.append(make('p', 'demo-own', t.own));
  const cta = make('a', 'demo-cta', t.cta);
  cta.href = t.url; cta.target = '_blank'; cta.rel = 'noopener';
  const back = make('button', 'demo-back', t.back);
  back.type = 'button';
  back.addEventListener('click', () => box.close());
  inner.append(cta, back);
  box.replaceChildren(inner);
  box.showModal();
  box.scrollTop = 0;
  title.focus();
}

const open = (url) => {
  const message = new URL(url).searchParams.get('text');
  show(message ? 'chat' : 'open', message);
};

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-demo-info]')) return show('info');
  const a = e.target.closest('a[href^="https://wa.me/"], a[href^="tel:"], a[href^="mailto:"]');
  if (!a) return;
  e.preventDefault();
  if (a.protocol === 'tel:') show('tel');
  else if (a.protocol === 'mailto:') show('mail');
  else open(a.href);
});

// los formularios avisan con este evento antes de abrir WhatsApp
document.addEventListener('open-whatsapp', (e) => { e.preventDefault(); open(e.detail); });
