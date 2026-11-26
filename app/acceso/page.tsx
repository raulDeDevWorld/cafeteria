import Link from "next/link";
import { Suspense } from "react";
import { signIn, signUp, requestPasswordReset, updatePassword } from "./actions";

const messages: Record<string, string> = {
  "faltan-datos": "Completa los campos para continuar.",
  "datos-invalidos": "Revisa tus datos. La contrasena debe tener al menos 8 caracteres.",
  credenciales: "No pudimos validar esos datos. Revisa tu correo y contrasena.",
  "sin-configurar": "El acceso necesita las variables de Supabase en .env.local.",
  "registro-error": "No se pudo crear la cuenta. Revisa los datos o intenta con otro correo.",
  "revisa-correo": "Cuenta creada. Revisa tu correo para confirmar el registro.",
  "revisa-correo-reset": "Si el correo esta registrado, recibiras un enlace para restablecer tu contrasena.",
  "password-corto": "La contrasena nueva debe tener al menos 8 caracteres.",
  "sesion-expirada": "El enlace expiro. Solicita uno nuevo para continuar.",
};

export default function AccessPage({ searchParams }: PageProps<"/acceso">) {
  return <Suspense fallback={<main className="auth-page"><span className="auth-brand">grano</span></main>}><AccessContent searchParams={searchParams}/></Suspense>;
}

async function AccessContent({ searchParams }: { searchParams: PageProps<"/acceso">["searchParams"] }) {
  const params = await searchParams;
  const rawView = Array.isArray(params.vista) ? params.vista[0] : params.vista;
  const rawMessage = Array.isArray(params.mensaje) ? params.mensaje[0] : params.mensaje;
  const view = rawView ?? "entrar";
  const isRegister = view === "registro";
  const isReset = view === "recuperar";
  const isNewPassword = view === "nueva";

  return (
    <main className="auth-page">
      <Link className="auth-brand" href="/">
        <span className="auth-mark">g</span>
        <span><strong>grano</strong><small>CAFE DE ESPECIALIDAD</small></span>
      </Link>
      <div className="auth-layout">
        <section className="auth-story">
          <span className="section-kicker">UN BUEN DIA EMPIEZA AQUI</span>
          <h1>Tu pausa<br/><em>favorita</em> te espera.</h1>
          <p>Guarda tus visitas, celebra los pequenos rituales y disfruta de algo rico en Grano.</p>
          <div className="auth-story-note"><span>“</span><p>El cafe sabe mejor<br/>cuando nos volvemos a encontrar.</p></div>
        </section>
        <section className="auth-panel">
          <span className="section-kicker">{isRegister ? "BIENVENIDA AL CLUB" : isReset ? "RECUPERAR ACCESO" : isNewPassword ? "NUEVA CONTRASENA" : "QUE GUSTO VERTE"}</span>
          <h2>{isRegister ? "Crea tu cuenta" : isReset ? "Volvamos a entrar" : isNewPassword ? "Elige una contrasena" : "Inicia sesion"}</h2>
          <p className="auth-intro">{isRegister ? "Unos datos y ya eres parte de la casa." : isReset ? "Te enviaremos un enlace a tu correo." : isNewPassword ? "Usa al menos 8 caracteres para proteger tu cuenta." : "Entra a tu espacio en Grano Cafe."}</p>
          {rawMessage && <p className={`auth-message ${rawMessage.startsWith("revisa-correo") ? "success" : ""}`} role="status">{messages[rawMessage] ?? "No pudimos completar la solicitud."}</p>}
          {isRegister ? (
            <form action={signUp} className="auth-form">
              <label>Nombre completo<input name="full_name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Tu nombre"/></label>
              <label>Celular<input name="phone" type="tel" autoComplete="tel" required minLength={6} maxLength={30} placeholder="+591 7..."/></label>
              <label>Correo electronico<input name="email" type="email" autoComplete="email" required placeholder="tu@correo.com"/></label>
              <label>Contrasena<input name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="Minimo 8 caracteres"/></label>
              <button type="submit">Unirme al club <span>→</span></button>
              <p>Al registrarte aceptas que Grano use estos datos para gestionar tu cuenta de fidelizacion.</p>
            </form>
          ) : isReset ? (
            <form action={requestPasswordReset} className="auth-form">
              <label>Correo electronico<input name="email" type="email" autoComplete="email" required placeholder="tu@correo.com"/></label>
              <button type="submit">Enviar enlace <span>→</span></button>
            </form>
          ) : isNewPassword ? (
            <form action={updatePassword} className="auth-form">
              <label>Nueva contrasena<input name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="Minimo 8 caracteres"/></label>
              <button type="submit">Guardar contrasena <span>→</span></button>
            </form>
          ) : (
            <form action={signIn} className="auth-form">
              <label>Correo electronico<input name="email" type="email" autoComplete="email" required placeholder="tu@correo.com"/></label>
              <label>Contrasena<input name="password" type="password" autoComplete="current-password" required placeholder="Tu contrasena"/></label>
              <Link className="auth-forgot" href="/acceso?vista=recuperar">¿Olvidaste tu contrasena?</Link>
              <button type="submit">Entrar a mi cuenta <span>→</span></button>
            </form>
          )}
          <div className="auth-switch">{isRegister ? <>¿Ya eres parte? <Link href="/acceso">Inicia sesion</Link></> : <>¿Aun no tienes cuenta? <Link href="/acceso?vista=registro">Unete al club</Link></>}</div>
          <Link className="auth-back" href="/">← Volver a Grano Cafe</Link>
        </section>
      </div>
      <footer className="auth-footer">© 2025 Grano Cafe · La Paz, Bolivia</footer>
    </main>
  );
}
