"use client";

import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Home as HomeIcon, Coffee, Gift, UserRound, Search, ArrowRight, QrCode, ChevronRight, Plus, Clock3, ShoppingBag, Sparkles, Menu, X, type LucideIcon } from "lucide-react";
import { signOut } from "./acceso/actions";

type IconName = "home" | "coffee" | "gift" | "user" | "search" | "arrow" | "qr" | "chevron" | "plus" | "clock" | "bag" | "spark" | "menu" | "close";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const icons: Record<IconName, LucideIcon> = { home: HomeIcon, coffee: Coffee, gift: Gift, user: UserRound, search: Search, arrow: ArrowRight, qr: QrCode, chevron: ChevronRight, plus: Plus, clock: Clock3, bag: ShoppingBag, spark: Sparkles, menu: Menu, close: X };
  const Component = icons[name];
  return <Component size={size} strokeWidth={1.7} aria-hidden="true"/>;
}

const products = [
  { name: "Cappuccino", category: "Cafés", price: 22, note: "Espresso doble, leche sedosa y un toque de cacao.", image: "photo-1572442388796-11668a67e53d", tag: "Favorito" },
  { name: "Mocaccino", category: "Cafés", price: 25, note: "Chocolate artesanal, espresso y leche cremosa.", image: "photo-1579888944880-d98341245702", tag: "" },
  { name: "Frappé de caramelo", category: "Frappés", price: 30, note: "Café frío, caramelo salado y crema batida.", image: "photo-1577805947697-89e18249d767", tag: "Nuevo" },
  { name: "Croissant", category: "Postres", price: 15, note: "Hojaldre de mantequilla, recién horneado cada mañana.", image: "photo-1555507036-ab1f4038808a", tag: "" },
  { name: "Cheesecake", category: "Postres", price: 28, note: "Queso crema suave sobre base de galleta.", image: "photo-1533134242443-d4fd215305ad", tag: "" },
  { name: "Panini", category: "Salados", price: 32, note: "Jamón, queso fundido y pesto en pan artesanal.", image: "photo-1528735602780-2552fd46c7af", tag: "" },
  { name: "Cold brew", category: "Bebidas frías", price: 24, note: "Café de extracción lenta durante 18 horas.", image: "photo-1517701604599-bb29b565090c", tag: "" },
  { name: "Latte de vainilla", category: "Cafés", price: 24, note: "Espresso de origen y vainilla natural.", image: "photo-1461023058943-07fcbe16d735", tag: "" },
];

const categories = ["Todos", "Cafés", "Bebidas frías", "Frappés", "Postres", "Salados"];
const imageUrl = (id: string, width = 700) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export default function Home() {
  const [tab, setTab] = useState("Inicio");
  const [mode, setMode] = useState<"cliente" | "caja">("cliente");
  const [category, setCategory] = useState("Todos");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<(typeof products)[number] | null>(null);
  const [toast, setToast] = useState("");
  const [stamps, setStamps] = useState(6);
  const [mobileMenu, setMobileMenu] = useState(false);
  const filtered = useMemo(() => products.filter((product) => (category === "Todos" || product.category === category) && product.name.toLowerCase().includes(query.toLowerCase())), [category, query]);
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };

  const customerTabs = ["Inicio", "Menú", "Recompensas", "Perfil"];
  const adminTabs = ["Caja", "Clientes", "Movimientos", "Menú digital", "Recompensas", "Promociones", "Configuración"];

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <a className="brand" href="#inicio" onClick={() => { setMode("cliente"); setTab("Inicio"); }}>
          <span className="brand-mark"><Icon name="coffee" size={23}/></span>
          <span><strong>grano</strong><small>CAFÉ DE ESPECIALIDAD</small></span>
        </a>
        <div className="sidebar-label">TU ESPACIO</div>
        <nav className="side-nav" aria-label="Navegación principal">
          {(mode === "cliente" ? customerTabs : adminTabs).map((item, index) => {
            const icons: IconName[] = mode === "cliente" ? ["home", "coffee", "gift", "user"] : ["bag", "user", "clock", "coffee", "gift", "spark", "menu"];
            return <button key={item} className={`nav-link ${tab === item ? "active" : ""}`} onClick={() => { setTab(item); setMobileMenu(false); }}><Icon name={icons[index]} size={18}/><span>{item}</span>{item === "Caja" && mode === "caja" && <span className="nav-live"/>}</button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><span className="help-icon"><Icon name="spark" size={17}/></span><p>Un café, un momento.<br/><strong>Hecho con cariño.</strong></p></div>
          <div className="user-mini"><div className="avatar">CM</div><div><strong>Camila Méndez</strong><small>Miembro del club</small></div><button aria-label="Ver perfil" onClick={() => setTab("Perfil")}><Icon name="chevron" size={16}/></button></div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Abrir menú" onClick={() => setMobileMenu(!mobileMenu)}><Icon name={mobileMenu ? "close" : "menu"}/></button>
          <div className="breadcrumbs"><span>Grano Café</span><Icon name="chevron" size={14}/><strong>{tab}</strong></div>
          <div className="top-actions"><span className="open-status"><i/> Abierto ahora</span><a className="auth-shortcut" href="/acceso">Ingresar</a><button className="mode-switch" onClick={() => { const next = mode === "cliente" ? "caja" : "cliente"; setMode(next); setTab(next === "caja" ? "Caja" : "Inicio"); }}><span className="mode-dot"/><span>{mode === "cliente" ? "Vista cliente" : "Portal de caja"}</span><Icon name="chevron" size={14}/></button><div className="avatar top-avatar">CM</div></div>
        </header>

        <div className="page-content">
          {mode === "cliente" && tab === "Inicio" && <>
            <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> MARTES, 26 DE NOVIEMBRE</div><h1>Un buen día empieza<br/><em>con algo rico.</em></h1><p className="welcome-copy">Qué gusto tenerte por aquí, Camila. ☀️</p></div><button className="text-link" onClick={() => setTab("Menú")}>Explorar menú <Icon name="arrow" size={16}/></button></section>
            <div className="home-grid">
              <section className="loyalty-card">
                <div className="loyalty-top"><div><div className="loyalty-label"><Icon name="spark" size={15}/> CLUB GRANO</div><h2>Tu próxima pausa<br/>va por nuestra cuenta.</h2></div><span className="card-stamp">N.º 00842</span></div>
                <div className="stamp-row" aria-label={`${stamps} de 8 sellos`}>
                  {Array.from({ length: 8 }, (_, i) => <span key={i} className={`stamp ${i < stamps ? "earned" : ""}`}><Icon name="coffee" size={19}/></span>)}
                </div>
                <div className="loyalty-foot"><div><strong>{stamps} <span>/ 8 sellos</span></strong><small>Te faltan {8 - stamps} para tu café gratis</small></div><button className="qr-button" onClick={() => notify("Tu QR personal · GRANO-8F42")}><Icon name="qr" size={17}/> Mi QR</button></div>
              </section>
              <section className="side-promo"><div className="promo-image" style={{ backgroundImage: `url(${imageUrl("photo-1442512595331-e89e73853f31", 900)})` }}/><div className="promo-shade"/><div className="promo-content"><span className="promo-kicker">UN PEQUEÑO CAPRICHO</span><h3>Tu tarde<br/>merece un<br/><em>momento dulce.</em></h3><button onClick={() => { setTab("Menú"); setCategory("Postres"); }}>Ver postres <Icon name="arrow" size={15}/></button></div><span className="promo-index">01 — 03</span></section>
            </div>
            <section className="section-block"><div className="section-head"><div><span className="section-kicker">RECIÉN HECHO, PARA TI</span><h2>Los favoritos de la casa</h2></div><button className="subtle-link" onClick={() => setTab("Menú")}>Ver menú completo <Icon name="arrow" size={15}/></button></div><div className="product-grid home-products">{products.slice(0, 4).map((product) => <ProductCard key={product.name} product={product} onClick={() => setSelected(product)} />)}</div></section>
            <div className="home-bottom"><span><Icon name="clock" size={16}/> <strong>Hoy te esperamos</strong> · 8:00 a 21:00</span><span>Av. Montenegro 1280, La Paz <Icon name="arrow" size={14}/></span></div>
          </>}

          {mode === "cliente" && tab === "Menú" && <>
            <section className="menu-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> PREPARADO CON INTENCIÓN</div><h1>Algo rico<br/><em>te está esperando.</em></h1><p>Buenos ingredientes, manos expertas y tiempo para disfrutar.</p></div><div className="menu-count">{filtered.length.toString().padStart(2, "0")} <span>opciones</span></div></section>
            <div className="menu-toolbar"><div className="category-scroll">{categories.map((item) => <button key={item} className={`category-chip ${category === item ? "selected" : ""}`} onClick={() => setCategory(item)}>{item}</button>)}</div><label className="search-box"><Icon name="search" size={17}/><input placeholder="Buscar algo rico..." value={query} onChange={(event) => setQuery(event.target.value)}/><span>⌘ K</span></label></div>
            <div className="product-grid menu-products">{filtered.map((product) => <ProductCard key={product.name} product={product} onClick={() => setSelected(product)} />)}</div>
          </>}

          {mode === "cliente" && tab === "Recompensas" && <>
            <section className="menu-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> UN DETALLE DE LA CASA</div><h1>Lo bueno se<br/><em>comparte.</em></h1><p>Cada visita te acerca a algo especial.</p></div></section>
            <div className="reward-progress"><div><span className="section-kicker">TU PROGRESO</span><h2>{stamps} de 8 sellos reunidos</h2><p>{8 - stamps} cafés más y el próximo corre por nuestra cuenta.</p></div><div className="progress-track"><span style={{ width: `${stamps / 8 * 100}%` }}/></div></div>
            <section className="section-block reward-section"><div className="section-head"><div><span className="section-kicker">HECHAS PARA DISFRUTAR</span><h2>Tus recompensas</h2></div></div><div className="reward-grid"><article className="reward-card reward-ready"><div className="reward-art" style={{ backgroundImage: `url(${imageUrl("photo-1509042239860-f550ce710b93")})` }}><span>DISPONIBLE</span></div><div className="reward-details"><span className="section-kicker">8 SELLOS</span><h3>Un café de la casa</h3><p>Elige tu favorito. Un espresso, latte o cappuccino va por nuestra cuenta.</p><small>Canjea en caja mostrando tu perfil.</small><button onClick={() => notify("El canje se confirma en caja al mostrar tu QR.")}>Cómo canjear <Icon name="arrow" size={15}/></button></div></article><article className="reward-card reward-locked"><div className="reward-art" style={{ backgroundImage: `url(${imageUrl("photo-1481391319762-47dff72954d9")})` }}><span>PRÓXIMAMENTE</span></div><div className="reward-details"><span className="section-kicker">12 SELLOS</span><h3>Algo dulce para dos</h3><p>Una porción de nuestro postre del día para compartir.</p><small>Te faltan {Math.max(0, 12 - stamps)} sellos para desbloquear.</small></div></article></div></section>
          </>}

          {mode === "cliente" && tab === "Perfil" && <>
            <section className="menu-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> TU RINCÓN</div><h1>Hola, Camila.</h1><p>Tu historia con Grano, en un solo lugar.</p></div></section>
            <div className="profile-layout"><section className="profile-card"><div className="profile-avatar">CM</div><span className="section-kicker">MIEMBRO DESDE ABRIL 2025</span><h2>Camila Méndez</h2><p>camila.mendez@email.com<br/>+591 7012 3456</p><button className="outline-button" onClick={() => notify("La edición de perfil estará disponible al conectar tu cuenta.")}>Editar mis datos</button><form action={signOut} className="signout-form"><button type="submit">Cerrar sesión</button></form></section><section className="profile-side"><div className="qr-card"><div><span className="section-kicker">TU IDENTIFICADOR PERSONAL</span><h2>Tu QR de Grano</h2><p>Muéstralo en caja cada vez que nos visites.</p></div><div className="fake-qr"><QrArt/></div><span className="qr-id">GRANO · 8F42 90A1</span></div><div className="history-card"><div className="section-head"><div><span className="section-kicker">TUS ÚLTIMAS VISITAS</span><h2>Un historial bonito</h2></div></div><div className="history-row"><span className="history-icon"><Icon name="coffee" size={17}/></span><div><strong>Sellos por tu visita</strong><small>Hoy, 10:42 · Caja principal</small></div><b>+1 sello</b></div><div className="history-row"><span className="history-icon"><Icon name="gift" size={17}/></span><div><strong>Cappuccino de la casa</strong><small>18 nov · Recompensa canjeada</small></div><b className="history-redeem">−8 sellos</b></div></div></section></div>
          </>}

          {mode === "caja" && tab === "Caja" && <>
            <section className="cashier-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> PORTAL DE CAJA · TURNO MAÑANA</div><h1>Hola, Camila.</h1><p>Todo listo para hacer que el día de alguien sea mejor.</p></div><span className="cashier-date"><Icon name="clock" size={16}/> Mar, 26 nov · 10:42</span></section>
            <div className="cashier-layout"><section className="cashier-main"><div className="customer-lookup"><div className="lookup-title"><div><span className="section-kicker">NUEVA VISITA</span><h2>Encuentra a tu cliente</h2></div><button className="scan-button" onClick={() => notify("Permite el acceso a la cámara para escanear el QR.")}><Icon name="qr" size={17}/> Escanear QR</button></div><label className="search-box cashier-search"><Icon name="search" size={18}/><input placeholder="Nombre o número de celular"/><span>⌕</span></label><div className="customer-result"><div className="avatar customer-avatar">CM</div><div className="customer-info"><strong>Camila Méndez</strong><span>+591 7012 3456 · Miembro desde abr. 2025</span></div><span className="member-pill"><i/> Miembro</span></div></div>
              <div className="visit-card"><div className="visit-head"><div><span className="section-kicker">RESUMEN DE FIDELIDAD</span><h2>Una visita más, un momento mejor.</h2></div><span className="stamps-compact">{stamps}<small> / 8</small></span></div><div className="visit-stamps">{Array.from({ length: 8 }, (_, i) => <span key={i} className={`stamp ${i < stamps ? "earned" : ""}`}><Icon name="coffee" size={17}/></span>)}</div><div className="visit-controls"><div><span className="section-kicker">SELLOS DE ESTA COMPRA</span><div className="stepper"><button aria-label="Quitar sello" onClick={() => setStamps(Math.max(0, stamps - 1))}>−</button><strong>1 <small>sello</small></strong><button aria-label="Añadir sello" onClick={() => notify("Un sello por compra elegible.")}>+</button></div></div><button className="confirm-button" onClick={() => { setStamps(Math.min(8, stamps + 1)); notify("¡Sello agregado a Camila!"); }}>Agregar sello <Icon name="arrow" size={17}/></button></div></div>
              <div className="cashier-hint"><Icon name="spark" size={17}/><span><strong>¡Casi llega a su café gratis!</strong> A Camila le faltan {Math.max(0, 8 - stamps)} sellos para su recompensa.</span></div>
            </section><aside className="cashier-aside"><div className="aside-title"><span className="section-kicker">RESUMEN DE HOY</span><span className="live-dot"/></div><div className="daily-stat"><span>Visitas registradas</span><strong>24</strong><small>+6 vs. ayer</small></div><div className="daily-stat"><span>Sellos entregados</span><strong>31</strong><small>En 24 visitas</small></div><div className="daily-stat"><span>Recompensas canjeadas</span><strong>3</strong><small>Hoy en Grano</small></div><div className="aside-divider"/><span className="section-kicker">ACTIVIDAD RECIENTE</span><div className="activity-item"><span className="activity-dot"/><div><strong>Lucía Fernández</strong><small>+1 sello · hace 4 min</small></div></div><div className="activity-item"><span className="activity-dot gift-dot"/><div><strong>Diego Salvatierra</strong><small>Canje · hace 18 min</small></div></div><button className="subtle-link activity-link" onClick={() => setTab("Movimientos")}>Ver movimientos <Icon name="arrow" size={14}/></button></aside></div>
          </>}
          {mode === "caja" && tab !== "Caja" && <section className="coming-soon"><span className="coming-icon"><Icon name={tab === "Clientes" ? "user" : tab === "Recompensas" ? "gift" : "coffee"} size={25}/></span><div className="eyebrow"><span className="eyebrow-line"/> PORTAL GRANO</div><h1>{tab}</h1><p>Este espacio está preparado para conectarse con los datos reales de tu cafetería.</p><button className="text-link" onClick={() => setTab("Caja")}>Volver a caja <Icon name="arrow" size={16}/></button></section>}
        </div>
        <footer className="page-footer"><span>© 2025 Grano Café · La Paz, Bolivia</span><span>Un buen café toma su tiempo. <span className="footer-heart">♥</span></span></footer>
      </section>

      <nav className="mobile-bottom-nav" aria-label="Navegación móvil">{(mode === "cliente" ? customerTabs : ["Caja", "Clientes", "Recompensas", "Perfil"]).map((item, index) => { const icons: IconName[] = mode === "cliente" ? ["home", "coffee", "gift", "user"] : ["bag", "user", "gift", "menu"]; return <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}><Icon name={icons[index]} size={20}/><span>{item}</span></button>; })}</nav>

      {selected && <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-label={selected.name} onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Cerrar" onClick={() => setSelected(null)}><Icon name="close"/></button><div className="modal-image" style={{ backgroundImage: `url(${imageUrl(selected.image, 1000)})` }}/><div className="modal-body"><span className="section-kicker">{selected.category.toUpperCase()} · PREPARADO AL MOMENTO</span><h2>{selected.name}</h2><p>{selected.note}</p><div><span className="modal-price">Bs {selected.price}</span><button className="confirm-button" onClick={() => { setSelected(null); notify("Disponible para disfrutar en Grano Café."); }}>Perfecto <Icon name="arrow" size={16}/></button></div></div></section></div>}
      {toast && <div className="toast"><span>✓</span>{toast}</div>}
    </main>
  );
}

function ProductCard({ product, onClick }: { product: (typeof products)[number]; onClick: () => void }) {
  return <button className="product-card" onClick={onClick}><div className="product-image" style={{ backgroundImage: `url(${imageUrl(product.image)})` }}>{product.tag && <span className="product-tag">{product.tag}</span>}<span className="product-open"><Icon name="arrow" size={15}/></span></div><div className="product-info"><div><span>{product.category}</span><h3>{product.name}</h3></div><strong>Bs {product.price}</strong></div><p>{product.note}</p></button>;
}

function QrArt() { return <QRCodeSVG value="grano:customer-demo-8F42-90A1" size={85} level="M" marginSize={1} title="Código QR personal de demostración" fgColor="#594332"/>; }
