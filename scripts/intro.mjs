// L'intro « Siya » (src/intro/intro.js) dans son propre fichier, chargé avant le script principal : elle démarre dès que la
// page est lue, sans attendre GSAP ni le reste de l'interface. Vite réunirait les deux scripts d'une même page ; elle est
// donc une entrée à part (vite.config.js), et cette extension écrit sa balise dans les pages qui ont une couche #intro.
export function intro() {
  return {
    name: 'intro',
    transformIndexHtml: {
      order: 'post',
      handler(html, { path, bundle }) {
        if (!html.includes('id="intro"')) return html;
        let tag = '<script type="module" src="/src/intro/intro.js"></script>';
        if (bundle) {
          const chunk = Object.values(bundle).find((file) => file.type === 'chunk' && file.isEntry && file.name === 'intro');
          if (!chunk) throw new Error('intro : entrée « intro » introuvable dans le build (vite.config.js)');
          const depth = path.replace(/^\//, '').split('/').length - 1;
          tag = `<script type="module" crossorigin src="${depth ? '../'.repeat(depth) : './'}${chunk.fileName}"></script>`;
        }
        return html.replace(/<script type="module"/, `${tag}\n  $&`);
      },
    },
  };
}
