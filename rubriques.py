"""Public sections, generated alongside the static portfolio (Du Bois Data Portraits system)."""
from html import escape
import hashlib, re, unicodedata

EMBLEMS = {
    '__all__': (
        '<svg class="dubois-emblem" viewBox="0 0 48 48" aria-hidden="true">'
        '<rect x="3" y="3" width="19" height="19" fill="var(--crimson)"/>'
        '<rect x="26" y="3" width="19" height="19" fill="var(--emerald)"/>'
        '<rect x="3" y="26" width="19" height="19" fill="var(--gold)"/>'
        '<rect x="26" y="26" width="19" height="19" fill="var(--ink)"/>'
        '</svg>'
    ),
    'Actuariat & data': (
        '<svg class="dubois-emblem" viewBox="0 0 48 48" aria-hidden="true">'
        '<circle cx="24" cy="24" r="20" fill="none" stroke="var(--crimson)" stroke-width="4.2"/>'
        '<circle cx="24" cy="24" r="13" fill="none" stroke="var(--emerald)" stroke-width="4.2"/>'
        '<circle cx="24" cy="24" r="6" fill="none" stroke="var(--gold)" stroke-width="4"/>'
        '<circle cx="24" cy="24" r="2.2" fill="var(--ink)"/>'
        '</svg>'
    ),
    'Web': (
        '<svg class="dubois-emblem" viewBox="0 0 48 48" aria-hidden="true">'
        '<rect x="4" y="6" width="40" height="7" fill="var(--ink)"/>'
        '<rect x="4" y="16" width="31" height="7" fill="var(--crimson)"/>'
        '<rect x="4" y="26" width="23" height="7" fill="var(--gold)"/>'
        '<rect x="4" y="36" width="14" height="7" fill="var(--emerald)"/>'
        '</svg>'
    ),
    'IA': (
        '<svg class="dubois-emblem" viewBox="0 0 48 48" aria-hidden="true">'
        '<rect x="4" y="4" width="8" height="8" fill="var(--emerald)"/>'
        '<rect x="15" y="4" width="8" height="8" fill="var(--emerald)"/>'
        '<rect x="26" y="4" width="8" height="8" fill="var(--gold)"/>'
        '<rect x="37" y="4" width="8" height="8" fill="var(--crimson)"/>'
        '<rect x="4" y="15" width="8" height="8" fill="var(--emerald)"/>'
        '<rect x="15" y="15" width="8" height="8" fill="var(--ink)"/>'
        '<rect x="26" y="15" width="8" height="8" fill="var(--gold)"/>'
        '<rect x="37" y="15" width="8" height="8" fill="var(--ink)"/>'
        '<rect x="4" y="26" width="8" height="8" fill="var(--gold)"/>'
        '<rect x="15" y="26" width="8" height="8" fill="var(--crimson)"/>'
        '<rect x="26" y="26" width="8" height="8" fill="var(--emerald)"/>'
        '<rect x="37" y="26" width="8" height="8" fill="var(--gold)"/>'
        '<rect x="4" y="37" width="8" height="8" fill="var(--ink)"/>'
        '<rect x="15" y="37" width="8" height="8" fill="var(--emerald)"/>'
        '<rect x="26" y="37" width="8" height="8" fill="var(--crimson)"/>'
        '<rect x="37" y="37" width="8" height="8" fill="var(--emerald)"/>'
        '</svg>'
    ),
    'Lectures': (
        '<svg class="dubois-emblem" viewBox="0 0 48 48" aria-hidden="true">'
        '<rect x="4" y="18" width="8" height="26" fill="var(--crimson)"/>'
        '<rect x="15" y="8" width="8" height="36" fill="var(--gold)"/>'
        '<rect x="26" y="14" width="8" height="30" fill="var(--emerald)"/>'
        '<rect x="37" y="24" width="8" height="20" fill="var(--ink)"/>'
        '</svg>'
    ),
    'Foi': (
        '<svg class="dubois-emblem" viewBox="0 0 48 48" aria-hidden="true">'
        '<path d="M24 4 A20 20 0 0 1 44 24 L34 24 A10 10 0 0 0 24 14 Z" fill="var(--crimson)"/>'
        '<path d="M44 24 A20 20 0 0 1 24 44 L24 34 A10 10 0 0 0 34 24 Z" fill="var(--gold)"/>'
        '<path d="M24 44 A20 20 0 0 1 4 24 L14 24 A10 10 0 0 0 24 34 Z" fill="var(--emerald)"/>'
        '<path d="M4 24 A20 20 0 0 1 24 4 L24 14 A10 10 0 0 0 14 24 Z" fill="var(--ink)"/>'
        '</svg>'
    ),
}

def emblem_for(key):
    return EMBLEMS.get(key, EMBLEMS['__all__'])

SECTIONS = [
    dict(key='Actuariat & data', title='Sciences actuarielles', slug='sciences-actuarielles', symbol='∑', theme='emerald', description='Probabilités, données et modélisation du risque. Mes projets pour mettre les sciences actuarielles en pratique.', label='projet', action='Explorer l’actuariat'),
    dict(key='Web', title='Programmation', slug='developpement-web', symbol='</>', theme='crimson', description='Les sites et applications que je crée sur mon temps libre. Des idées qui deviennent des outils à utiliser.', label='projet', action='Voir la programmation'),
    dict(key='IA', title='Intelligence artificielle', slug='intelligence-artificielle', symbol='IA', theme='gold', description='Mes expériences avec l’intelligence artificielle, les outils que j’explore et ce que j’apprends en les construisant.', label='projet', action='Explorer l’IA'),
    dict(key='Lectures', title='Lectures & découvertes', slug='lectures', symbol='Aa', theme='emerald', description='Un espace pour les livres, les idées et les découvertes que j’ai envie de partager.', label='partage', action='Lire les lectures'),
    dict(key='Foi', title='Foi & Bible', slug='foi-bible', symbol='Foi', theme='crimson', description='Ma relation avec Jésus, mes lectures de la Bible et mes réflexions autour de la foi.', label='partage', action='Lire Foi & Bible'),
]

def catalog(items):
    sections = [dict(section) for section in SECTIONS]
    keys = {s['key'] for s in sections}
    for p in items:
        key = p.get('category', '')
        if key not in keys:
            stem = re.sub('[^a-z0-9]+', '-', unicodedata.normalize('NFKD', key).encode('ascii', 'ignore').decode().lower()).strip('-')[:45] or 'rubrique'
            sections.append(dict(key=key, title=key, slug=stem + '-' + hashlib.sha256(key.encode()).hexdigest()[:8], symbol='P', theme='gold', description='Mes projets, découvertes et partages autour de ' + key + '.', label='projet'))
            keys.add(key)
    for s in sections:
        s['count'] = sum(p.get('category', '') == s['key'] for p in items)
    return sections

def count_label(s):
    return f"{s['count']} {s['label']}{'s' if s['count'] != 1 else ''}"

def hub(items, render_projects=None):
    cards = []
    for s in catalog(items):
        action = s.get('action') or ('Voir les projets' if s['label'] == 'projet' else 'Lire les partages')
        cards.append(f'''<a class="section-card tone-{s['theme']}" href="rubriques/{s['slug']}.html">
  <div class="section-card-top">
    <span class="card-symbol-badge" aria-hidden="true">{emblem_for(s['key'])}</span>
    <span class="card-count-pill">{count_label(s)}</span>
  </div>
  <h3 class="card-title">{escape(s['title'])}</h3>
  <p class="card-desc">{escape(s['description'])}</p>
  <div class="section-card-bottom">
    <span class="card-btn">{action} <span aria-hidden="true">→</span></span>
  </div>
</a>''')
    projects_part = render_projects(items) if render_projects else ''
    rubrics_part = f'''<section class="hub-rubrics-block" id="rubriques" aria-labelledby="rubriques-title">
  <div class="browse-header">
    <h2 class="browse-label" id="rubriques-title">Explorer par rubrique</h2>
  </div>
  <div class="rubric-grid">{''.join(cards)}</div>
</section>'''
    return projects_part + rubrics_part

def pages(source, items, render_projects):
    header = source.split('<main id="contenu">', 1)[0]
    contact = source[source.index('<section class="contact-section"'):]
    header = re.sub(r'href="assets/fonts\.css(\?v=[^"]*)?"', r'href="../assets/fonts.css\1"', header)
    header = re.sub(r'href="styles\.css(\?v=[^"]*)?"', r'href="../styles.css\1"', header)
    header = re.sub(r'src="script\.js(\?v=[^"]*)?"', r'src="../script.js\1"', header)
    header = header.replace('href="rubriques/tous-les-projets.html"', 'href="tous-les-projets.html"')
    header = re.sub(r'href="#(?!contenu)([^\"]+)"', r'href="../index.html#\1"', header)
    contact = re.sub(r'href="#([^\"]+)"', r'href="../index.html#\1"', contact)
    contact = contact.replace('href="admin.html"', 'href="../admin.html"')
    output = {}
    individual = catalog(items)
    sections = [dict(key='__all__', title='Tous mes projets', slug='tous-les-projets', symbol='P', theme='emerald', description='Tous mes projets réunis ici : sciences actuarielles, développement web et intelligence artificielle. Choisis ensuite une rubrique pour approfondir.', label='projet', count=sum(s['count'] for s in individual if s['label'] == 'projet'))] + individual
    for s in sections:
        head = re.sub(r'<title>.*?</title>', lambda _: '<title>' + escape(s['title']) + ' — Benjamin Minko</title>', header)
        head = re.sub(r'<meta name="description"[^>]*>', lambda _: '<meta name="description" content="' + escape(s['description'], quote=True) + '">', head)
        head = head.replace('<body>', '<body data-rubrique="' + escape(s['key'], quote=True) + '">')
        navigation = '<nav class="rubric-navigation" aria-label="Changer de rubrique">' + ''.join(f'<a href="{x["slug"]}.html"' + (' aria-current="page"' if x['key'] == s['key'] else '') + '>' + escape(x['title']) + '</a>' for x in sections) + '</nav>'
        selected = [p for p in items if (p.get('category') not in ('Lectures', 'Foi') if s['key'] == '__all__' else p.get('category') == s['key'])]
        content = render_projects(selected).replace('src="uploads/', 'src="../uploads/').replace('href="./', 'href="../')
        if not selected:
            content = '<div class="rubric-empty"><span class="rubric-empty-emblem" aria-hidden="true">' + emblem_for(s['key']) + '</span><h2>Les premières pages <em>restent à écrire.</em></h2><p>Cette rubrique accueillera bientôt mes ' + ('lectures et découvertes.' if s['key'] == 'Lectures' else 'partages autour de la Bible et de ma foi.' if s['key'] == 'Foi' else 'projets et explorations.') + '</p><a class="button" href="../index.html#projets">Explorer les autres rubriques →</a></div>'
        body = f'''<main id="contenu"><section class="wrap rubric-page"><a class="breadcrumb" href="../index.html#rubriques">← Toutes les rubriques</a><header class="rubric-heading tone-{s['theme']}"><div class="rubric-heading-copy"><h1>{escape(s['title'])}</h1><p>{escape(s['description'])}</p></div><div class="rubric-heading-side"><span class="rubric-count-badge">{count_label(s)}</span><span class="section-symbol" aria-hidden="true">{emblem_for(s['key'])}</span></div></header>{navigation}<div class="rubric-content"><h2>{'Mes partages' if s['label'] == 'partage' else 'Mes projets'} <span>{s['count']}</span></h2><div class="filters" hidden></div><p class="sr-only" id="filter-status" role="status"></p>{content}</div></section>'''
        output[s['slug'] + '.html'] = head.replace('<html lang="fr">', '<html lang="fr"><!-- Generated portfolio rubrique -->') + body + contact
    return output
