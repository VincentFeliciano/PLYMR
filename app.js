{
  const $ = id => document.getElementById(id);

  // Light box photos: [file, caption, line]
  const prints = [
    ['print-winged-knight', 'Winged Knight', 'grim'],
    ['fantasy-dwarf-wizard', 'Dwarf Wizard', 'fantasy'],
    ['print-hunter', 'The Hunter', 'grim'],
    ['fantasy-serpent-mage', 'Serpent Mage', 'fantasy'],
    ['print-penitent', 'The Penitent', 'grim'],
    ['fantasy-halberd-dwarf', 'Halberd Dwarf', 'fantasy'],
    ['print-standard-bearer', 'Standard Bearer', 'grim'],
    ['fantasy-skeleton-warrior', 'Skeleton Warrior', 'fantasy'],
    ['print-bomb-rider', 'Bomb Rider', 'grim'],
    ['fantasy-bear-brute', 'Bear Brute', 'fantasy'],
    ['print-haloed-priest', 'Haloed Priest', 'grim'],
    ['fantasy-spider-rogue', 'Spider Rogue', 'fantasy'],
    ['print-iron-brute', 'Iron Brute', 'grim'],
    ['fantasy-hammer-barbarian', 'Hammer Barbarian', 'fantasy'],
    ['print-trench-soldier', 'Trench Soldier', 'grim'],
    ['fantasy-halberd-knight', 'Halberd Knight', 'fantasy'],
    ['print-sword-knight', 'Sword & Pistol Knight', 'grim'],
    ['fantasy-hooded-rogue', 'Hooded Rogue', 'fantasy'],
    ['print-gas-mask-pair', 'Gas Mask Pair', 'grim'],
    ['fantasy-flail-ogre', 'Flail Ogre', 'fantasy'],
    ['print-spiked-lord', 'Spiked Lord', 'grim'],
    ['fantasy-knife-dancer', 'Knife Dancer', 'fantasy'],
    ['print-greatsword-wraith', 'Greatsword Wraith', 'grim'],
    ['fantasy-hammer-dwarf', 'Hammer Dwarf', 'fantasy'],
    ['print-cleaver-brute', 'Cleaver Brute', 'grim'],
    ['fantasy-axe-dwarf', 'Axe Dwarf', 'fantasy'],
    ['print-blade-horror', 'Blade Horror', 'grim'],
    ['fantasy-wanderer', 'Wanderer', 'fantasy'],
    ['print-crusader', 'Crusader', 'grim']
  ];

  const posters = [
    ['poster-winged-knight-sunburst', 'Wings of War poster'],
    ['ad-pulp', 'Grimdark Minis pulp ad'],
    ['poster-dwarf-wizard-arch', 'Mushroom Magic poster'],
    ['poster-hunter-stripes', 'The Hunter poster'],
    ['poster-serpent-mage-sunburst', 'Snake Charmer poster'],
    ['poster-penitent-pulp', 'The Penitent poster'],
    ['ad-sunburst', 'Print Your Own Army ad']
  ];

  const ogre = [
    ['ogre-front', 'Front'],
    ['ogre-left', 'Left side'],
    ['ogre-back', 'Back'],
    ['ogre-right', 'Right side'],
    ['ogre-front-low', 'Low front']
  ];

  const src = f => `assets/${f}.jpg`;

  $('grid').innerHTML = prints.map(([f, c, t]) =>
    `<figure class="card" tabindex="0" data-t="${t}" data-f="${f}"><img src="${src(f)}" alt="${c} miniature in unpainted grey resin" loading="lazy" width="720" height="960"><figcaption>${c}</figcaption></figure>`
  ).join('');

  $('reel').innerHTML = posters.map(([f, a]) =>
    `<figure><img src="${src(f)}" alt="${a}" loading="lazy"></figure>`
  ).join('');

  $('thumbs').innerHTML = ogre.map(([f, a], i) =>
    `<button type="button" data-f="${f}" aria-pressed="${i === 0}" aria-label="${a} view"><img src="${src(f)}" alt="" loading="lazy"></button>`
  ).join('');

  // Gallery filter
  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    for (const t of $('tabs').children) t.setAttribute('aria-selected', t === b);
    const f = b.dataset.f;
    for (const c of $('grid').children) c.hidden = f !== 'all' && c.dataset.t !== f;
  });

  // Lightbox
  const box = $('box');
  const open = card => {
    $('big').src = src(card.dataset.f);
    $('big').alt = card.querySelector('img').alt;
    $('cap').textContent = card.querySelector('figcaption').textContent;
    if (box.showModal) box.showModal();
  };
  $('grid').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) open(c); });
  $('grid').addEventListener('keydown', e => {
    const c = e.target.closest('.card');
    if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(c); }
  });
  $('close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });

  // Poster reel
  const reel = $('reel');
  const step = dir => {
    const w = reel.firstElementChild.getBoundingClientRect().width + 22;
    reel.scrollBy({ left: dir * w, behavior: 'smooth' });
  };
  $('prev').addEventListener('click', () => step(-1));
  $('next').addEventListener('click', () => step(1));
  reel.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });

  // Painted showcase angles
  $('thumbs').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    for (const t of $('thumbs').children) t.setAttribute('aria-pressed', t === b);
    $('ogre').src = src(b.dataset.f);
    $('ogre').alt = `Painted ogre miniature, ${b.getAttribute('aria-label').replace(' view', '').toLowerCase()} view`;
  });
}
