import React, { useState, useMemo } from "react";
import {
    Home, Search, Sparkles, MessageCircle, User, TrendingUp, Bell,
    ShieldCheck, Lock, Crown, ArrowUpRight, Check, Building2, Users,
    Briefcase, ChevronRight, X, CreditCard, LogOut
} from "lucide-react";

/**
 * SORTED OUT — Web App shell
 * -----------------------------------------------------------------------
 * Contrato de datos esperado del backend (TypeScript / AWS) — solo referencia,
 * no se ejecuta en este archivo, sirve para alinear con los controllers reales:
 *
 * interface UserProfile {
 *   id: string;
 *   name: string;
 *   email: string;
 *   accountType: "client" | "company";
 *   profileType?: "specialist" | "studio" | "freelancer"; // solo si accountType === "client"
 *   plan: "free" | "pro" | "enterprise";
 * }
 *
 * interface PlanUsage {
 *   messagesUsed: number;
 *   messagesLimit: number | null;       // null = ilimitado
 *   limitWindow: "day" | "week";
 *   savedMatches: number;
 *   activeConversations: number;
 * }
 *
 * interface CompanyUsage extends PlanUsage {
 *   seatsUsed: number;
 *   seatsTotal: number;
 *   activeBriefs: number;
 *   candidatesContacted: number;
 *   teamMembers: { name: string; role: string; messagesUsed: number }[];
 * }
 * -----------------------------------------------------------------------
 */

// ---------- Mock data (sustituye llamadas reales a la API) ----------

const PROFILE_TYPES = {
    specialist: {
        label: "Especialista independiente",
        blurb: "Resuelve un problema puntual con alta especialización.",
        sampleName: "Alex Morgan",
        sampleTagline:
            "Founder, operador y builder buscando especialistas de confianza que ayuden a crear progreso medible.",
    },
    studio: {
        label: "Estudio / equipo",
        blurb: "Pequeños equipos que entregan proyectos completos.",
        sampleName: "Studio Northline",
        sampleTagline:
            "Equipo especializado en posicionamiento, mensajes y sistemas de diseño para marcas en etapa temprana.",
    },
    freelancer: {
        label: "Freelancer",
        blurb: "Talento flexible disponible por proyecto o por hora.",
        sampleName: "Marcus Reed",
        sampleTagline:
            "Operador de GTM independiente, en quien confían equipos en etapa semilla para su primer lanzamiento.",
    },
};

const COMPANY_PROFILE = {
    label: "Perfil de compañía",
    blurb: "Un único perfil ejecutado por la organización.",
    sampleName: "Acme Ventures",
    sampleTagline:
        "Buscamos talento especializado para acelerar el lanzamiento de nuestra línea B2B.",
};

const MATCHES = [
    { name: "Talia Simmons", fit: 97, role: "Product quality specialist con experiencia de lanzamiento en salud y fintech.", tags: ["Entornos de lanzamiento rápido", "Procesos de QA sólidos", "Comunicación y reportes claros"] },
    { name: "Marcus Reed", fit: 93, role: "Operador de GTM independiente, en quien confían equipos en etapa semilla.", tags: ["Sistemas de crecimiento de audiencia", "Colaboración cross-funcional", "Experiencia en lanzamientos B2B"] },
    { name: "Studio Northline", fit: 88, role: "Equipo especialista en posicionamiento, mensajes y sistemas de diseño.", tags: ["Claridad de marca", "Velocidad de equipo pequeño", "Fuerte facilitación estratégica"] },
];

const SEARCH_RESULTS = [
    { name: "Avery Stone", role: "Growth strategist · Especialista independiente", fit: 96, tags: ["Escaló audiencia de 20k a 150k en 8 meses", "Fuerte en sistemas de contenido y GTM", "Confiable para equipos B2B early-stage"] },
    { name: "Nia Walker", role: "Lifecycle marketer · Northline Collective", fit: 91, tags: ["Construyó journeys que redujeron churn", "Experiencia profunda en email, CRM y activación", "Comunicación cross-funcional clara"] },
    { name: "Daniel Cruz", role: "Brand & content lead · Freelance studio", fit: 87, tags: ["Crecimiento de audiencia vía narrativa", "Portafolio sólido en marcas fundador-líder", "Estilo de ejecución rápido"] },
];

const CONVERSATIONS = [
    { name: "Talia Simmons", preview: "Compartimos alcance, rango de presupuesto y estructura recomendada para el primer sprint.", time: "hace 1 hora", unread: true },
    { name: "Marcus Reed", preview: "Perfecto, empiezo a preparar el plan de lanzamiento para la próxima semana.", time: "hace 3 horas", unread: false },
    { name: "Studio Northline", preview: "Les envío el sistema de marca actualizado antes del viernes.", time: "ayer", unread: false },
];

const PLAN_TIERS = [
    { key: "free", name: "Free", desc: "Ideal para explorar la plataforma. Puedes elegir y escribirle a hasta 5 personas.", icon: null },
    { key: "pro", name: "Pro", desc: "Conversaciones ilimitadas, insights de progreso más ricos y matching más rápido.", icon: <Crown size={16} /> },
    { key: "enterprise", name: "Enterprise", desc: "Partner de éxito dedicado, pools privados de talento, beta features, controles de equipo y onboarding a medida.", icon: <Crown size={16} /> },
];

const TEAM_USAGE = [
    { name: "Alex Morgan", role: "Hiring lead", messagesUsed: 34 },
    { name: "Priya Nair", role: "Recruiter", messagesUsed: 21 },
    { name: "Jon Baptiste", role: "Recruiter", messagesUsed: 12 },
];

// ---------- Small building blocks ----------

function Eyebrow({ children }) {
    return <div className="eyebrow">{children}</div>;
}

function TopBadges() {
    return (
        <div className="top-badges">
            <span className="pill"><ShieldCheck size={13} /> SESIÓN SEGURA</span>
            <span className="pill"><Lock size={13} /> RUTAS PROTEGIDAS</span>
        </div>
    );
}

function UserChip({ name, onClick }) {
    const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("");
    return (
        <button className="user-chip" onClick={onClick}>
            <span className="avatar">{initials}</span>
            <span className="user-chip-name">{name}</span>
        </button>
    );
}

function PageHeader({ eyebrow, title, description, userName }) {
    return (
        <div className="page-header">
            <div>
                <Eyebrow>{eyebrow}</Eyebrow>
                <h1>{title}</h1>
                <p className="page-desc">{description}</p>
            </div>
            <div className="page-header-right">
                <TopBadges />
                <div className="header-icons">
                    <button className="icon-btn" aria-label="Notificaciones"><Bell size={17} /></button>
                    <UserChip name={userName} />
                </div>
            </div>
        </div>
    );
}

function FitBadge({ fit }) {
    return (
        <span className="fit-badge">
            {fit}%<br />fit
        </span>
    );
}

function MatchCard({ m, compact }) {
    return (
        <div className="match-card">
            <div className="match-card-top">
                <h3>{m.name}</h3>
                <FitBadge fit={m.fit} />
            </div>
            <p className="match-role">{m.role}</p>
            <ul className="match-tags">
                {m.tags.map((t) => (
                    <li key={t}><ShieldCheck size={14} /> {t}</li>
                ))}
            </ul>
            {!compact && (
                <div className="match-actions">
                    <button className="btn btn-primary">Guardar perfil</button>
                    <button className="btn btn-outline"><MessageCircle size={14} /> Iniciar conversación</button>
                </div>
            )}
        </div>
    );
}

// ---------- Pages ----------

function Overview({ state }) {
    const { plan, messagesLeft, messagesLimit, accountType } = state;
    return (
        <>
            <PageHeader
                eyebrow="SORTED OUT WORKSPACE"
                title="Overview"
                description="Un centro de mando tranquilo para tus briefs, matches, mensajes y uso del plan."
                userName={state.userName}
            />
            <div className="grid two">
                <div className="card card-hero">
                    <Eyebrow>MOMENTUM</Eyebrow>
                    <h2>Tu workspace mantiene resultados, confianza y progreso en un solo lugar.</h2>
                    <p className="muted">
                        Piensa en esto como el lado producto de Sorted Out: parte motor de búsqueda,
                        parte workspace de relaciones y parte tracker de resultados para un mejor
                        matching profesional.
                    </p>
                    <button className="btn btn-primary btn-lg" onClick={() => state.setView("search")}>
                        Iniciar búsqueda <ArrowUpRight size={15} />
                    </button>
                    <div className="stat-row">
                        <div className="stat">
                            <span className="stat-label">BRIEFS ACTIVOS</span>
                            <strong>4</strong>
                            <span className="stat-sub">2 briefs ya muestran matches</span>
                        </div>
                        <div className="stat">
                            <span className="stat-label">MATCHES GUARDADOS</span>
                            <strong>28</strong>
                            <span className="stat-sub">Curados por fit y señales de confianza</span>
                        </div>
                        <div className="stat">
                            <span className="stat-label">
                                {plan === "free" ? "MENSAJES RESTANTES" : "MENSAJES ESTA SEMANA"}
                            </span>
                            <strong>{messagesLimit ? `${messagesLeft}` : "∞"}</strong>
                            <span className="stat-sub">
                                {plan === "free"
                                    ? "Pro elimina los límites para hablar con todo tu shortlist"
                                    : "Tu plan no tiene límite de conversaciones"}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <Eyebrow>AJUSTE DE SUSCRIPCIÓN</Eyebrow>
                    <h2 className="h2-sm">Guía de planes</h2>
                    <div className="plan-list">
                        {PLAN_TIERS.map((t) => (
                            <div className={`plan-item ${plan === t.key ? "active" : ""}`} key={t.key}>
                                <div className="plan-item-title">{t.icon} {t.name}</div>
                                <p>{t.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}

function SearchPage({ state }) {
    const [mode, setMode] = useState("people");
    return (
        <>
            <PageHeader
                eyebrow="SORTED OUT WORKSPACE"
                title="Search"
                description="Ejecuta búsquedas directas o matching potenciado por resultados para encontrar a la persona o compañía correcta, más rápido."
                userName={state.userName}
            />
            <div className="grid two">
                <div className="card">
                    <Eyebrow>BÚSQUEDA POTENCIADA</Eyebrow>
                    <h2 className="h2-sm">Describe a quién o qué estás buscando</h2>
                    <p className="muted">
                        Busca directamente o deja que Sorted Out interprete tu brief, muestre el mejor
                        fit y explique por qué cada match tiene sentido.
                    </p>
                    <div className="segmented">
                        <button className={mode === "people" ? "active" : ""} onClick={() => setMode("people")}>Buscar personas</button>
                        <button className={mode === "company" ? "active" : ""} onClick={() => setMode("company")}>Buscar compañías</button>
                    </div>
                    <label className="field">
                        <span>¿Qué quieres lograr?</span>
                        <input defaultValue="Hacer crecer nuestra audiencia antes del lanzamiento" />
                    </label>
                    <div className="field-row">
                        <label className="field">
                            <span>Skills o contexto</span>
                            <input placeholder="Lifecycle, GTM, B2B SaaS" />
                        </label>
                        <label className="field">
                            <span>Timeline</span>
                            <input placeholder="Necesito shortlist en 7 días" />
                        </label>
                    </div>
                    <label className="field">
                        <span>Dale más detalle a la plataforma</span>
                        <textarea placeholder="Comparte contexto, cómo se ve el éxito, qué no ha funcionado y qué es importante para el fit." rows={3} />
                    </label>
                    <button className="btn btn-primary btn-lg">Iniciar búsqueda inteligente <ArrowUpRight size={15} /></button>
                    <div className="tag-row">
                        <span className="tag"><TrendingUp size={13} /> Ranking orientado a resultados</span>
                        <span className="tag"><Search size={13} /> Razonamiento de match transparente</span>
                    </div>
                </div>

                <div className="card">
                    <div className="card-title-row">
                        <div>
                            <Eyebrow>RESULTADOS DE MATCH</Eyebrow>
                            <h2 className="h2-sm">Vista previa de resultados</h2>
                        </div>
                        <span className="pill pill-accent"><Sparkles size={13} /> FIT ENGINE ACTIVO</span>
                    </div>
                    <div className="stack">
                        {SEARCH_RESULTS.map((m) => <MatchCard m={m} compact key={m.name} />)}
                    </div>
                </div>
            </div>
        </>
    );
}

function MatchesPage({ state }) {
    const { plan, messagesLeft, messagesLimit } = state;
    return (
        <>
            <PageHeader
                eyebrow="SORTED OUT WORKSPACE"
                title="Matches"
                description="Revisa a las personas y compañías mejor rankeadas, entiende el fit y elige dónde iniciar la conversación."
                userName={state.userName}
            />
            <div className="grid two">
                <div className="card">
                    <Eyebrow>MATCH ROOM</Eyebrow>
                    <h2 className="h2-sm">Tus matches de mayor confianza</h2>
                    <div className="stack">
                        {MATCHES.map((m) => <MatchCard m={m} key={m.name} />)}
                    </div>
                </div>
                <div className="card">
                    <Eyebrow>LÍMITES DE CONVERSACIÓN</Eyebrow>
                    <h2 className="h2-sm"><Crown size={16} className="inline-icon" /> Cómo cambia el acceso según el plan</h2>
                    <div className="plan-list">
                        {PLAN_TIERS.map((t) => (
                            <div className={`plan-item ${plan === t.key ? "active" : ""}`} key={t.key}>
                                <div className="plan-item-title">{t.name}</div>
                                <p>{t.desc}</p>
                            </div>
                        ))}
                    </div>
                    {plan === "free" && (
                        <div className="inline-banner">
                            <span>Te quedan <strong>{messagesLeft}</strong> de {messagesLimit} mensajes esta semana.</span>
                            <button className="btn btn-primary btn-sm" onClick={() => state.setView("subscription")}>Mejorar plan</button>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

function MessagesPage({ state }) {
    const { plan, messagesLeft, messagesLimit } = state;
    const locked = plan === "free" && messagesLeft <= 0;
    return (
        <>
            <PageHeader
                eyebrow="SORTED OUT WORKSPACE"
                title="Messages"
                description="Continúa tus conversaciones activas y controla cuántos mensajes te quedan en tu plan."
                userName={state.userName}
            />
            <div className="grid two">
                <div className="card">
                    <Eyebrow>CONVERSACIONES</Eyebrow>
                    <h2 className="h2-sm">Bandeja de conversaciones</h2>
                    <div className="stack">
                        {CONVERSATIONS.map((c) => (
                            <div className="conv-row" key={c.name}>
                                <span className="avatar avatar-sm">{c.name.split(" ").map((p) => p[0]).join("")}</span>
                                <div className="conv-body">
                                    <div className="conv-top">
                                        <strong>{c.name}</strong>
                                        <span className="conv-time">{c.time}</span>
                                    </div>
                                    <p className={c.unread ? "unread" : ""}>{c.preview}</p>
                                </div>
                                {c.unread && <span className="dot" />}
                            </div>
                        ))}
                    </div>
                    {locked && (
                        <div className="locked-state">
                            <Lock size={18} />
                            <p>Alcanzaste tu límite de mensajes de esta semana. Mejora tu plan para seguir conversando sin límites.</p>
                            <button className="btn btn-primary" onClick={() => state.setView("subscription")}>Ver planes</button>
                        </div>
                    )}
                </div>

                <div className="card">
                    <Eyebrow>TU CUPO</Eyebrow>
                    <h2 className="h2-sm">Mensajes disponibles</h2>
                    {messagesLimit ? (
                        <>
                            <div className="quota-ring-wrap">
                                <div className="quota-number">{messagesLeft}<span>/{messagesLimit}</span></div>
                                <p className="muted">mensajes restantes esta semana</p>
                            </div>
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${(messagesLeft / messagesLimit) * 100}%` }} />
                            </div>
                            <p className="muted small">El cupo se reinicia cada lunes. Pro y Enterprise no tienen límite de conversaciones.</p>
                            <button className="btn btn-outline btn-lg" onClick={() => state.setView("subscription")}>Comparar planes</button>
                        </>
                    ) : (
                        <>
                            <div className="quota-ring-wrap">
                                <div className="quota-number">∞</div>
                                <p className="muted">mensajes ilimitados con tu plan actual</p>
                            </div>
                            <button className="btn btn-primary btn-lg" onClick={() => state.setView("subscription")}>
                                Ver suscripción y uso <ArrowUpRight size={15} />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}

function ProfilePage({ state }) {
    const isCompany = state.accountType === "company";
    const profile = isCompany ? COMPANY_PROFILE : PROFILE_TYPES[state.profileType];
    return (
        <>
            <PageHeader
                eyebrow="SORTED OUT WORKSPACE"
                title="Profile"
                description="Mira tu wall de actividad, la fuerza de tu perfil y cómo evoluciona tu cuenta en la plataforma."
                userName={state.userName}
            />
            <div className="grid two">
                <div className="card">
                    <div className="card-title-row">
                        <div>
                            <Eyebrow>TU PERFIL</Eyebrow>
                            <h2>{profile.sampleName}</h2>
                        </div>
                        <button className="btn btn-outline btn-sm">Editar perfil <ArrowUpRight size={13} /></button>
                    </div>
                    <p className="muted">{profile.sampleTagline}</p>
                    <span className="badge-type">
                        {isCompany ? <Building2 size={13} /> : <User size={13} />} {profile.label}
                    </span>
                    <div className="stat-row three">
                        <div className="stat">
                            <Briefcase size={16} className="stat-icon" />
                            <strong>{isCompany ? "6" : "3"}</strong>
                            <span className="stat-sub">{isCompany ? "Briefs abiertos" : "Briefs abiertos"}</span>
                        </div>
                        <div className="stat">
                            <Sparkles size={16} className="stat-icon" />
                            <strong>{isCompany ? "19" : "12"}</strong>
                            <span className="stat-sub">Proyectos lanzados</span>
                        </div>
                        <div className="stat">
                            <ShieldCheck size={16} className="stat-icon" />
                            <strong>{isCompany ? "54" : "36"}</strong>
                            <span className="stat-sub">Intros de confianza</span>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <Eyebrow>WALL DE ACTIVIDAD</Eyebrow>
                    <h2 className="h2-sm">Actividad reciente del perfil</h2>
                    <div className="stack">
                        <div className="activity-item">
                            <div className="activity-top"><strong>Guardaste tres especialistas de crecimiento</strong><span>14 min</span></div>
                            <p>Enfocados en construcción de audiencia B2B y optimización de ciclo inicial.</p>
                        </div>
                        <div className="activity-item">
                            <div className="activity-top"><strong>Actualizaste tu brief de resultados</strong><span>1 hora</span></div>
                            <p>Agregaste timing, contexto de presupuesto y estilo de colaboración preferido.</p>
                        </div>
                        <div className="activity-item">
                            <div className="activity-top"><strong>Recordatorio de pricing para tu plan</strong><span>hoy</span></div>
                            <p>Mejorar a Enterprise desbloquea pools privados, beta features y soporte de éxito.</p>
                        </div>
                    </div>
                </div>
            </div>

            {!isCompany && (
                <div className="card" style={{ marginTop: 20 }}>
                    <Eyebrow>TIPO DE PERFIL</Eyebrow>
                    <h2 className="h2-sm">Cambiar tipo de perfil de cliente</h2>
                    <div className="profile-type-grid">
                        {Object.entries(PROFILE_TYPES).map(([key, p]) => (
                            <button
                                key={key}
                                className={`profile-type-card ${state.profileType === key ? "active" : ""}`}
                                onClick={() => state.setProfileType(key)}
                            >
                                <strong>{p.label}</strong>
                                <span>{p.blurb}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
}

function IdeasPage({ state }) {
    return (
        <>
            <PageHeader
                eyebrow="SORTED OUT WORKSPACE"
                title="Ideas"
                description="Un espacio para guardar hipótesis, briefs en borrador y notas antes de convertirlas en una búsqueda."
                userName={state.userName}
            />
            <div className="card">
                <Eyebrow>BORRADORES</Eyebrow>
                <h2 className="h2-sm">Aún no tienes ideas guardadas</h2>
                <p className="muted">
                    Cuando guardes una nota o un brief en progreso, aparecerá aquí para que puedas
                    retomarlo cuando quieras convertirlo en una búsqueda activa.
                </p>
                <button className="btn btn-primary btn-lg">+ Crear idea</button>
            </div>
        </>
    );
}

function SubscriptionPage({ state }) {
    const isCompany = state.accountType === "company";
    return (
        <>
            <PageHeader
                eyebrow="SORTED OUT WORKSPACE"
                title="Subscription & usage"
                description={
                    isCompany
                        ? "Uso del plan a nivel de compañía: asientos, briefs activos y consumo del equipo."
                        : "Tu suscripción personal y cómo estás usando tu cuenta este ciclo."
                }
                userName={state.userName}
            />

            <div className="card">
                <div className="card-title-row">
                    <div>
                        <Eyebrow>PLAN ACTUAL</Eyebrow>
                        <h2><Crown size={18} className="inline-icon" /> {PLAN_TIERS.find((t) => t.key === state.plan).name}</h2>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                        <button className="btn btn-outline btn-sm"><CreditCard size={14} /> Facturación</button>
                        <button className="btn btn-primary btn-sm">Cambiar de plan</button>
                    </div>
                </div>
                <p className="muted">{PLAN_TIERS.find((t) => t.key === state.plan).desc}</p>
            </div>

            {isCompany ? (
                <div className="grid two" style={{ marginTop: 20 }}>
                    <div className="card">
                        <Eyebrow>USO DE COMPAÑÍA</Eyebrow>
                        <h2 className="h2-sm">Consumo del equipo</h2>
                        <div className="stat-row three">
                            <div className="stat"><Users size={16} className="stat-icon" /><strong>3/5</strong><span className="stat-sub">Asientos usados</span></div>
                            <div className="stat"><Briefcase size={16} className="stat-icon" /><strong>6</strong><span className="stat-sub">Briefs activos</span></div>
                            <div className="stat"><MessageCircle size={16} className="stat-icon" /><strong>67</strong><span className="stat-sub">Candidatos contactados (mes)</span></div>
                        </div>
                        <button className="btn btn-outline btn-lg" style={{ marginTop: 16 }}>+ Invitar miembro del equipo</button>
                    </div>
                    <div className="card">
                        <Eyebrow>MIEMBROS</Eyebrow>
                        <h2 className="h2-sm">Uso por miembro del equipo</h2>
                        <div className="stack">
                            {TEAM_USAGE.map((m) => (
                                <div className="team-row" key={m.name}>
                                    <span className="avatar avatar-sm">{m.name.split(" ").map((p) => p[0]).join("")}</span>
                                    <div className="team-body">
                                        <strong>{m.name}</strong>
                                        <span className="stat-sub">{m.role}</span>
                                    </div>
                                    <span className="team-count">{m.messagesUsed} mensajes</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="grid two" style={{ marginTop: 20 }}>
                    <div className="card">
                        <Eyebrow>USO DE CLIENTE</Eyebrow>
                        <h2 className="h2-sm">Tu consumo este ciclo</h2>
                        <div className="stat-row three">
                            <div className="stat"><MessageCircle size={16} className="stat-icon" /><strong>{state.messagesLimit ? `${state.messagesLimit - state.messagesLeft}/${state.messagesLimit}` : "∞"}</strong><span className="stat-sub">Mensajes usados</span></div>
                            <div className="stat"><Sparkles size={16} className="stat-icon" /><strong>28</strong><span className="stat-sub">Matches guardados</span></div>
                            <div className="stat"><Users size={16} className="stat-icon" /><strong>3</strong><span className="stat-sub">Conversaciones activas</span></div>
                        </div>
                    </div>
                    <div className="card">
                        <Eyebrow>FACTURACIÓN</Eyebrow>
                        <h2 className="h2-sm">Historial reciente</h2>
                        <div className="stack">
                            <div className="billing-row"><span>Jul 2026</span><span>Plan {PLAN_TIERS.find((t) => t.key === state.plan).name}</span><Check size={14} /></div>
                            <div className="billing-row"><span>Jun 2026</span><span>Plan {PLAN_TIERS.find((t) => t.key === state.plan).name}</span><Check size={14} /></div>
                            <div className="billing-row"><span>May 2026</span><span>Plan Free</span><Check size={14} /></div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

// ---------- Shell (sidebar + router) ----------

const NAV_ITEMS = [
    { key: "overview", label: "Overview", icon: Home },
    { key: "search", label: "Search", icon: Search },
    { key: "matches", label: "Matches", icon: Sparkles },
    { key: "messages", label: "Messages", icon: MessageCircle },
    { key: "profile", label: "Profile", icon: User },
    { key: "ideas", label: "Ideas", icon: TrendingUp },
];

export default function SortedOutApp() {
    const [view, setView] = useState("overview");
    const [accountType, setAccountType] = useState("client"); // client | company
    const [profileType, setProfileType] = useState("specialist"); // specialist | studio | freelancer
    const [plan, setPlan] = useState("free"); // free | pro | enterprise

    const messagesLimit = plan === "free" ? 5 : null;
    const [messagesUsed] = useState(3);
    const messagesLeft = messagesLimit ? Math.max(messagesLimit - messagesUsed, 0) : null;

    const userName = accountType === "company" ? COMPANY_PROFILE.sampleName : PROFILE_TYPES[profileType].sampleName;

    const state = useMemo(() => ({
        view, setView, accountType, setAccountType, profileType, setProfileType,
        plan, setPlan, messagesLimit, messagesLeft, userName,
    }), [view, accountType, profileType, plan, messagesLimit, messagesLeft, userName]);

    const Page = {
        overview: Overview, search: SearchPage, matches: MatchesPage,
        messages: MessagesPage, profile: ProfilePage, ideas: IdeasPage,
        subscription: SubscriptionPage,
    }[view] || Overview;

    const initials = userName.split(" ").map((p) => p[0]).slice(0, 2).join("");

    return (
        <div className="app-root">
            <style>{CSS}</style>

            <aside className="sidebar">
                <div className="brand">
                    <span className="brand-name">SORTED OUT</span>
                    <span className="brand-pill">WEB APP</span>
                </div>

                <button className="user-card" onClick={() => setView("profile")}>
                    <span className="avatar">{initials}</span>
                    <span className="user-card-info">
                        <strong>{userName}</strong>
                        <span>{accountType === "company" ? "acme@sortedout.co" : "alex@sortedout.co"}</span>
                    </span>
                </button>

                <div className="preview-controls">
                    <span className="preview-label">TIPO DE CUENTA</span>
                    <div className="segmented segmented-sm">
                        <button className={accountType === "client" ? "active" : ""} onClick={() => setAccountType("client")}>
                            <User size={13} /> Cliente
                        </button>
                        <button className={accountType === "company" ? "active" : ""} onClick={() => setAccountType("company")}>
                            <Building2 size={13} /> Compañía
                        </button>
                    </div>

                    {accountType === "client" && (
                        <>
                            <span className="preview-label">TIPO DE PERFIL</span>
                            <select className="select" value={profileType} onChange={(e) => setProfileType(e.target.value)}>
                                {Object.entries(PROFILE_TYPES).map(([k, p]) => (
                                    <option value={k} key={k}>{p.label}</option>
                                ))}
                            </select>
                        </>
                    )}

                    <span className="preview-label">SIMULAR PLAN</span>
                    <div className="segmented segmented-sm">
                        {PLAN_TIERS.map((t) => (
                            <button key={t.key} className={plan === t.key ? "active" : ""} onClick={() => setPlan(t.key)}>{t.name}</button>
                        ))}
                    </div>
                </div>

                <nav className="nav">
                    {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
                        <button key={key} className={`nav-item ${view === key ? "active" : ""}`} onClick={() => setView(key)}>
                            <Icon size={16} /> {label}
                        </button>
                    ))}
                </nav>

                <div className="plan-card">
                    <div className="plan-card-top">
                        <Crown size={16} />
                        <strong>Tu plan actual</strong>
                    </div>
                    <p>
                        {plan === "free" && "Free te deja explorar y hablar con hasta 5 personas."}
                        {plan === "pro" && "Pro te da conversaciones ilimitadas, matching más rápido y reportes de progreso."}
                        {plan === "enterprise" && "Enterprise suma pools privados, soporte de éxito y controles de equipo."}
                    </p>

                    {plan === "free" ? (
                        <div className="quota-chip">
                            <MessageCircle size={13} /> Te quedan <strong>{messagesLeft}</strong> de {messagesLimit} mensajes
                        </div>
                    ) : (
                        <button className="btn btn-primary btn-sm btn-block" onClick={() => setView("subscription")}>
                            Ver suscripción y uso <ChevronRight size={14} />
                        </button>
                    )}

                    <button className="link-btn" onClick={() => setView("subscription")}>
                        <TrendingUp size={13} /> Comparar planes
                    </button>
                </div>
            </aside>

            <main className="main">
                <div className="main-inner">
                    <Page state={state} />
                </div>
            </main>
        </div>
    );
}

// ---------- Styles ----------

const CSS = `
:root {
  --bg: #0e1424;
  --bg-sidebar: #0b1120;
  --card: #1b2436;
  --card-alt: #161d2d;
  --border: rgba(255,255,255,0.07);
  --accent: #8b9af0;
  --accent-strong: #7688ec;
  --accent-soft: rgba(139,154,240,0.14);
  --text: #f4f6fb;
  --text-secondary: #98a3bd;
  --text-muted: #6d7996;
  --radius: 18px;
  --radius-sm: 12px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}
* { box-sizing: border-box; }
body, html {
  margin: 0;
  padding: 0;
  min-height: 100vh;
  background-color: var(--bg);
}
.app-root {
  display: flex;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  overflow: hidden;
}
.sidebar {
  width: 272px;
  flex-shrink: 0;
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 22px 18px;
  gap: 18px;
}
.brand { display: flex; align-items: center; gap: 10px; }
.brand-name { font-weight: 700; font-size: 13px; letter-spacing: 1.5px; }
.brand-pill {
  font-size: 10px; letter-spacing: 1px; color: var(--text-muted);
  border: 1px solid var(--border); border-radius: 20px; padding: 2px 8px;
}
.user-card {
  display: flex; align-items: center; gap: 10px;
  background: var(--card); border: 1px solid var(--border);
  border-radius: var(--radius-sm); padding: 10px 12px; cursor: pointer; text-align: left;
}
.user-card-info { display: flex; flex-direction: column; font-size: 12px; }
.user-card-info strong { font-size: 13.5px; }
.user-card-info span { color: var(--text-muted); }
.avatar {
  width: 34px; height: 34px; border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), #4d5fc9);
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 700; color: #0e1424; flex-shrink: 0;
}
.avatar-sm { width: 28px; height: 28px; font-size: 10.5px; }
.preview-controls {
  background: var(--card-alt); border: 1px dashed var(--border);
  border-radius: var(--radius-sm); padding: 12px; display: flex; flex-direction: column; gap: 6px;
}
.preview-label { font-size: 9.5px; letter-spacing: 1px; color: var(--text-muted); margin-top: 4px; }
.select {
  background: var(--card); border: 1px solid var(--border); color: var(--text);
  border-radius: 8px; padding: 7px 8px; font-size: 12px;
}
.segmented { display: flex; background: var(--card); border-radius: 999px; padding: 3px; border: 1px solid var(--border); }
.segmented button {
  flex: 1; border: none; background: transparent; color: var(--text-secondary);
  font-size: 12.5px; padding: 8px 10px; border-radius: 999px; cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 5px; font-family: inherit;
}
.segmented button.active { background: var(--accent); color: #0e1424; font-weight: 600; }
.segmented-sm button { padding: 6px 8px; font-size: 11px; }
.nav { display: flex; flex-direction: column; gap: 2px; }
.nav-item {
  display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: var(--radius-sm);
  background: transparent; border: none; color: var(--text-secondary); font-size: 13.5px;
  cursor: pointer; text-align: left; font-family: inherit;
}
.nav-item:hover { background: var(--card-alt); color: var(--text); }
.nav-item.active { background: var(--accent); color: #0e1424; font-weight: 600; }
.plan-card {
  margin-top: auto; background: var(--card); border: 1px solid var(--border);
  border-radius: var(--radius-sm); padding: 14px; display: flex; flex-direction: column; gap: 10px;
}
.plan-card-top { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--accent); }
.plan-card p { font-size: 12px; color: var(--text-secondary); line-height: 1.5; margin: 0; }
.quota-chip {
  font-size: 11.5px; color: var(--text-secondary); background: var(--accent-soft);
  border-radius: 8px; padding: 7px 9px; display: flex; align-items: center; gap: 6px;
}
.quota-chip strong { color: var(--text); }
.link-btn {
  display: flex; align-items: center; gap: 5px; background: none; border: none;
  color: var(--accent); font-size: 12px; cursor: pointer; padding: 0; font-family: inherit;
}
.main { flex: 1; overflow-y: auto; padding: 26px 30px; }
.main-inner { max-width: 1080px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; flex-wrap: wrap; }
.eyebrow { font-size: 11px; letter-spacing: 1.6px; color: var(--accent); font-weight: 600; margin-bottom: 6px; }
.page-header h1 { font-size: 28px; margin: 0 0 8px; }
.page-desc { color: var(--text-secondary); font-size: 14px; max-width: 520px; line-height: 1.5; margin: 0; }
.page-header-right { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
.top-badges { display: flex; gap: 8px; }
.pill {
  font-size: 10.5px; letter-spacing: 0.6px; color: var(--text-secondary);
  border: 1px solid var(--border); border-radius: 999px; padding: 5px 10px;
  display: flex; align-items: center; gap: 5px;
}
.pill-accent { color: var(--accent); border-color: var(--accent-soft); background: var(--accent-soft); }
.header-icons { display: flex; align-items: center; gap: 10px; }
.icon-btn {
  width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--border);
  background: var(--card); color: var(--text-secondary); display: flex; align-items: center; justify-content: center; cursor: pointer;
}
.user-chip { display: flex; align-items: center; gap: 8px; background: transparent; border: none; cursor: pointer; }
.user-chip-name { font-size: 13px; font-weight: 600; }
.grid.two { display: grid; grid-template-columns: 1.15fr 1fr; gap: 20px; }
@media (max-width: 900px) { .grid.two { grid-template-columns: 1fr; } .sidebar { width: 220px; } }
.card {
  background: var(--card); border: 1px solid var(--border); border-radius: var(--radius);
  padding: 22px; display: flex; flex-direction: column; gap: 10px;
}
.card-hero h2 { font-size: 21px; line-height: 1.35; margin: 0; }
.h2-sm { font-size: 18px; margin: 0; }
.muted { color: var(--text-secondary); font-size: 13.5px; line-height: 1.55; margin: 0; }
.muted.small { font-size: 12px; }
.card-title-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.btn {
  border: none; border-radius: 999px; font-family: inherit; font-size: 13px; font-weight: 600;
  padding: 10px 16px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; justify-content: center;
}
.btn-primary { background: var(--accent); color: #0e1424; }
.btn-primary:hover { background: var(--accent-strong); }
.btn-outline { background: transparent; border: 1px solid var(--border); color: var(--text); }
.btn-lg { padding: 12px 20px; width: fit-content; }
.btn-sm { padding: 7px 12px; font-size: 12px; }
.btn-block { width: 100%; }
.stat-row { display: flex; gap: 12px; margin-top: 8px; flex-wrap: wrap; }
.stat-row.three .stat { flex: 1 1 30%; }
.stat {
  flex: 1; background: var(--card-alt); border: 1px solid var(--border); border-radius: var(--radius-sm);
  padding: 14px; display: flex; flex-direction: column; gap: 4px; min-width: 120px;
}
.stat-label { font-size: 9.5px; letter-spacing: 1px; color: var(--text-muted); }
.stat strong { font-size: 22px; }
.stat-sub { font-size: 11.5px; color: var(--text-muted); }
.stat-icon { color: var(--accent); }
.plan-list { display: flex; flex-direction: column; gap: 10px; }
.plan-item { background: var(--card-alt); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 12px 14px; }
.plan-item.active { border-color: var(--accent); background: var(--accent-soft); }
.plan-item-title { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 13.5px; margin-bottom: 4px; }
.plan-item p { margin: 0; font-size: 12px; color: var(--text-secondary); line-height: 1.5; }
.inline-banner {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  background: var(--accent-soft); border-radius: var(--radius-sm); padding: 12px 14px; font-size: 12.5px;
}
.field { display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; color: var(--text-secondary); }
.field input, .field textarea {
  background: var(--card-alt); border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px;
  color: var(--text); font-family: inherit; font-size: 13px; resize: none;
}
.field-row { display: flex; gap: 12px; }
.field-row .field { flex: 1; }
.tag-row { display: flex; gap: 10px; flex-wrap: wrap; }
.tag { font-size: 11.5px; color: var(--text-secondary); border: 1px solid var(--border); border-radius: 999px; padding: 6px 10px; display: flex; align-items: center; gap: 5px; }
.stack { display: flex; flex-direction: column; gap: 12px; }
.match-card { background: var(--card-alt); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 16px; display: flex; flex-direction: column; gap: 8px; }
.match-card-top { display: flex; justify-content: space-between; align-items: flex-start; }
.match-card h3 { margin: 0; font-size: 16px; }
.match-role { margin: 0; font-size: 12.5px; color: var(--text-secondary); line-height: 1.5; }
.fit-badge { background: var(--accent); color: #0e1424; font-size: 10.5px; font-weight: 700; text-align: center; border-radius: 50%; width: 42px; height: 42px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; flex-shrink: 0; }
.match-tags { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.match-tags li { font-size: 12px; color: var(--text-secondary); display: flex; align-items: center; gap: 7px; }
.match-tags li svg { color: var(--accent); flex-shrink: 0; }
.match-actions { display: flex; gap: 8px; margin-top: 4px; }
.badge-type { align-self: flex-start; font-size: 11px; color: var(--accent); background: var(--accent-soft); border-radius: 999px; padding: 5px 10px; display: flex; align-items: center; gap: 5px; }
.activity-item { background: var(--card-alt); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 14px; }
.activity-top { display: flex; justify-content: space-between; gap: 10px; font-size: 13.5px; }
.activity-top span { color: var(--text-muted); font-size: 11px; white-space: nowrap; }
.activity-item p { margin: 6px 0 0; font-size: 12.5px; color: var(--text-secondary); line-height: 1.5; }
.profile-type-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.profile-type-card { background: var(--card-alt); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 14px; text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 4px; font-family: inherit; color: var(--text); }
.profile-type-card.active { border-color: var(--accent); background: var(--accent-soft); }
.profile-type-card span { font-size: 11.5px; color: var(--text-secondary); }
.conv-row { display: flex; align-items: center; gap: 12px; background: var(--card-alt); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 12px 14px; position: relative; }
.conv-body { flex: 1; }
.conv-top { display: flex; justify-content: space-between; font-size: 13px; }
.conv-time { color: var(--text-muted); font-size: 11px; }
.conv-row p { margin: 3px 0 0; font-size: 12.5px; color: var(--text-secondary); }
.conv-row p.unread { color: var(--text); font-weight: 500; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); flex-shrink: 0; }
.locked-state { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 20px; color: var(--text-secondary); border: 1px dashed var(--border); border-radius: var(--radius-sm); margin-top: 6px; }
.quota-ring-wrap { text-align: center; padding: 10px 0; }
.quota-number { font-size: 40px; font-weight: 700; }
.quota-number span { font-size: 18px; color: var(--text-muted); font-weight: 500; }
.progress-bar { height: 8px; border-radius: 999px; background: var(--card-alt); overflow: hidden; }
.progress-fill { height: 100%; background: var(--accent); border-radius: 999px; }
.inline-icon { vertical-align: -3px; margin-right: 4px; }
.team-row { display: flex; align-items: center; gap: 10px; background: var(--card-alt); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 12px; }
.team-body { flex: 1; display: flex; flex-direction: column; font-size: 13px; }
.team-count { font-size: 12px; color: var(--text-secondary); }
.billing-row { display: flex; justify-content: space-between; align-items: center; background: var(--card-alt); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 14px; font-size: 12.5px; color: var(--text-secondary); }
.billing-row svg { color: var(--accent); }

/* --- Mobile Responsiveness --- */
@media (max-width: 768px) {
  .app-root {
    flex-direction: column;
    min-height: 100vh;
    border-radius: 0;
    border: none;
  }
  .sidebar {
    width: 100%;
    padding: 16px;
    border-right: none;
    border-bottom: 1px solid var(--border);
    gap: 16px;
  }
  .nav {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 4px;
  }
  .nav::-webkit-scrollbar {
    display: none; /* Hide scrollbar for nav */
  }
  .nav-item {
    white-space: nowrap;
    padding: 8px 12px;
  }
  .main {
    padding: 20px 16px;
  }
  .page-header {
    flex-direction: column;
    gap: 16px;
  }
  .page-header-right {
    width: 100%;
    flex-direction: row-reverse;
    justify-content: space-between;
    align-items: center;
  }
  .top-badges {
    display: none;
  }
  .stat-row, .stat-row.three {
    flex-direction: column;
  }
  .stat-row .stat {
    width: 100%;
  }
  .profile-type-grid {
    grid-template-columns: 1fr;
  }
  .field-row {
    flex-direction: column;
  }
  .activity-top {
    flex-direction: column;
    gap: 4px;
  }
  .conv-row {
    align-items: flex-start;
  }
  .plan-card {
    display: none;
  }
}
`;