export function loginPage({ failed, rememberedUsername, remember }) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#0a0d36">
<title>Acceso · Visor Mina</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 25% 10%,#202956,transparent 55%),radial-gradient(ellipse at 90% 90%,#05f2db0d,transparent 45%),#0a0d36;color:#f5f7ff;font:15px/1.5 system-ui,sans-serif}
main{width:min(100%,440px);padding:clamp(28px,6vw,44px);background:linear-gradient(145deg,#1b2048,#141638);border:1px solid #a6baff33;border-radius:24px;box-shadow:0 24px 80px #03051a80}
header{text-align:center;margin-bottom:27px}
img{display:block;width:auto;height:54px;margin:0 auto 17px}
h1{margin:0;font-size:26px;line-height:1.2;letter-spacing:-.025em}
header p{margin:12px 0 0;color:#c0cbea;font-size:14px}
.eyebrow{display:block;margin-bottom:12px;font-size:10px;letter-spacing:.2em;color:#05f2db;font-weight:600}
.access-note{margin:24px 0 0;padding-top:20px;border-top:1px solid #a6baff24;color:#97a9d0;font-size:11px;text-align:center;letter-spacing:.04em}
form{display:grid;gap:16px}
label{display:grid;gap:6px;font-weight:600;font-size:14px}
input,button{width:100%;min-height:48px;border-radius:9px;font:inherit}
input{padding:10px 13px;background:#0a0d3680;color:#f5f7ff;border:1px solid #a6baff47;font-size:16px}
input::placeholder{color:#97a9d0}
.remember{display:flex;align-items:center;gap:10px;min-height:36px;color:#c0cbea;font-weight:500;cursor:pointer}
.remember input{width:18px;min-height:0;height:18px;margin:0;padding:0;accent-color:#05f2db}
button{border:0;background:#fb8e52;color:#0a1830;font-weight:700;cursor:pointer;transition:background .15s}
button:hover{background:#ffab7b}
:focus-visible{outline:2px solid #05f2db;outline-offset:3px}
.error{margin:0;padding:10px 12px;border-radius:8px;background:#f58b7d17;color:#ffb4a9;font-size:14px}
</style>
</head>
<body>
<main aria-labelledby="login-title">
<header>
  <img src="/assets/minverso-logo.png" alt="Minverso" width="81" height="54">
  <span class="eyebrow">EXPLORADOR 3D · MINVERSO</span>
  <h1 id="login-title">Visor Mina</h1>
  <p>Inicia sesión para explorar el modelo 3D.</p>
</header>
<form method="post">
  <label>Usuario<input name="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Tu usuario" value="${rememberedUsername}" maxlength="64" required${failed ? ' aria-describedby="login-error"' : ''}></label>
  <label>Contraseña<input name="password" type="password" autocomplete="current-password" maxlength="256" required${failed ? ' aria-describedby="login-error"' : ''}></label>
  <label class="remember"><input type="checkbox" name="remember-username" value="yes"${remember ? ' checked' : ''}>Recordar usuario</label>
  ${failed ? '<p class="error" id="login-error" role="alert">Usuario o contraseña incorrectos.</p>' : ''}
  <button type="submit">Ingresar</button>
</form>
<p class="access-note">Visualización de proyectos mineros</p>
</main>
</body>
</html>`;
}
