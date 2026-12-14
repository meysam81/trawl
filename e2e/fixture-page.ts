/**
 * The page the store images scan: a made-up studio's contact page, in the shapes Trawl
 * reads. Every address is on example.com, example.org or example.net.
 */
export const SITE = "https://example.com/contact";

export const PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Contact | Harbor &amp; Pine Studio</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Georgia, "Times New Roman", serif; color: #1c1917; background: #faf8f5; }
  header { display: flex; align-items: center; justify-content: space-between; padding: 26px 64px;
    border-bottom: 1px solid #e7e2da; font-size: 22px; font-weight: 700; letter-spacing: -0.01em; }
  header nav { font: 500 15px system-ui, sans-serif; color: #57534e; display: flex; gap: 28px; }
  main { padding: 48px 64px; max-width: 780px; }
  h1 { margin: 0 0 12px; font-size: 52px; letter-spacing: -0.02em; }
  .lead { margin: 0 0 40px; font: 19px/1.55 system-ui, sans-serif; color: #57534e; max-width: 640px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 40px; }
  .card { background: #fff; border: 1px solid #e7e2da; border-radius: 10px; padding: 20px 22px;
    font: 15px/1.6 system-ui, sans-serif; }
  .card.wide { grid-column: span 2; }
  .card h2 { margin: 0 0 6px; font: 700 13px system-ui, sans-serif; text-transform: uppercase;
    letter-spacing: 0.08em; color: #a8a29e; }
  .card a { color: #1c1917; }
  h3 { margin: 0 0 14px; font-size: 24px; }
  ul { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(2, 1fr);
    gap: 10px 20px; font: 16px system-ui, sans-serif; }
  .social { margin-top: 36px; font: 15px system-ui, sans-serif; color: #78716c; }
  li span { color: #78716c; }
</style>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Organization","name":"Harbor & Pine Studio","email":"careers@example.org"}
</script></head>
<body>
<header><span>Harbor &amp; Pine Studio</span></header>
<main>
  <h1>Say hello</h1>
  <p class="lead">We design and build websites for small shops, studios and clinics. Write to the right desk and a person answers within a working day.</p>
  <div class="grid">
    <div class="card"><h2>General</h2><a href="mailto:hello@example.com">hello@example.com</a><br>Mon to Fri, 9 to 17</div>
    <div class="card"><h2>Support</h2><a href="mailto:support@example.com">support@example.com</a><br>Replies within a working day</div>
    <div class="card wide"><h2>Press and partners</h2>press@example.org<br><span data-email="partners@example.net">partners@example.net</span></div>
  </div>
  <h3>The team</h3>
  <ul>
    <li>Maria Okafor, studio lead<br><a href="mailto:maria.okafor@example.com">maria.okafor@example.com</a></li>
    <li>Daniel Reyes, engineering<br><a href="mailto:daniel.reyes@example.com">daniel.reyes@example.com</a></li>
    <li>Tom Lindqvist, accounts<br>tom.lindqvist [at] example [dot] org</li>
    <li>Lena Fischer, partnerships<br><a href="mailto:lena.fischer@example.net">lena.fischer@example.net</a></li>
  </ul>
  <p class="social"><a href="https://github.com/harbor-pine-demo">GitHub</a> · <a href="https://www.linkedin.com/company/harbor-pine-demo">LinkedIn</a> · <a href="/about">About us</a> · <a href="/team">Meet the team</a></p>
</main></body></html>`;
