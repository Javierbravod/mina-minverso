export function loginPage({ failed, rememberedUsername, remember }) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#141d22">
<title>Acceso · Visor Mina</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#141d22;color:#eef3f4;font:15px/1.5 system-ui,sans-serif}
main{width:min(100%,420px);padding:clamp(24px,6vw,36px);background:#18242b;border:1px solid #ffffff26;border-top:2px solid #c8f36b;border-radius:16px}
header{text-align:center;margin-bottom:27px}
img{display:block;width:auto;height:54px;margin:0 auto 17px}
h1{margin:0;font-size:26px;line-height:1.2;letter-spacing:-.025em}
header p{margin:8px 0 0;color:#b4c1c6}
form{display:grid;gap:16px}
label{display:grid;gap:6px;font-weight:600;font-size:14px}
input,button{width:100%;min-height:48px;border-radius:9px;font:inherit}
input{padding:10px 13px;background:#1e2d35;color:#eef3f4;border:1px solid #ffffff33;font-size:16px}
input::placeholder{color:#8fa1a8}
.remember{display:flex;align-items:center;gap:10px;min-height:36px;color:#b4c1c6;font-weight:500;cursor:pointer}
.remember input{width:18px;min-height:0;height:18px;margin:0;padding:0;accent-color:#c8f36b}
button{border:0;background:#c8f36b;color:#1b2a12;font-weight:700;cursor:pointer}
button:hover{background:#d9ff86}
:focus-visible{outline:2px solid #c8f36b;outline-offset:3px}
.error{margin:0;padding:10px 12px;border-radius:8px;background:#f58b7d17;color:#ffb4a9;font-size:14px}
</style>
</head>
<body>
<main aria-labelledby="login-title">
<header>
  <img src="/assets/minverso-logo.png" alt="Minverso" width="81" height="54">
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
</main>
</body>
</html>`;
}
