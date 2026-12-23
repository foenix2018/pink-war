#!/usr/bin/env python3
"""niveau20.html (Convergence) embarque sa propre copie des modules du jeu. Cet outil la remet à jour depuis dist/.

  python3 tools/convergence_modules.py            # liste les modules partagés qui ont changé
  python3 tools/convergence_modules.py --ecrire   # les remplace, avec les nouveaux modules qu'ils importent

Un module resté identique à celui du dépôt (à la version `--base`) est remplacé. Un module que Convergence a modifié pour
elle-même garde ses réglages : seuls les changements du dépôt depuis `--base` y sont fusionnés ; en cas de conflit il est laissé tel quel.
"""
import base64, gzip, json, os, re, subprocess, sys, tempfile

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ICI, 'dist', 'niveau20.html')
BALISE = re.compile(r'(<script type="application/json" id="pw-modules">)(.*?)(</script>)', re.S)
IMPORT = re.compile(r"""(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.{1,2}/[^'"?]+)(\?[^'"]*)?\2""")


def adapte(nom, code):
    """./x.js?v=1 devient pw/x.js, comme dans la page."""
    def f(m):
        cible = os.path.normpath(os.path.join(os.path.dirname(nom), m.group(3))).replace(os.sep, '/')
        return f'{m.group(1)}{m.group(2)}pw/{cible}{m.group(2)}'
    return IMPORT.sub(f, code)


def imports(nom, code):
    return {m.group(1) for m in re.finditer(r"""['"]pw/([^'"]+)['"]""", code)}


def actuel(nom):
    p = os.path.join(ICI, 'dist', nom)
    return open(p, encoding='utf8').read() if os.path.exists(p) else None


def ancien(nom, base):
    r = subprocess.run(['git', '-C', ICI, 'show', f'{base}:dist/{nom}'], capture_output=True)
    return r.stdout.decode('utf8') if r.returncode == 0 else None


def fusionne(ici, base, neuf):
    """Fusion à trois voies de git ; None s'il y a un conflit."""
    with tempfile.TemporaryDirectory() as d:
        f = []
        for i, t in enumerate((ici, base, neuf)):
            f.append(os.path.join(d, str(i)))
            open(f[-1], 'w', encoding='utf8').write(t)
        r = subprocess.run(['git', 'merge-file', '-p', *f], capture_output=True)
        return r.stdout.decode('utf8') if r.returncode == 0 else None


def main():
    base = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--base=')), 'HEAD')
    page = open(PAGE, encoding='utf8').read()
    m = BALISE.search(page)
    modules = json.loads(gzip.decompress(base64.b64decode(json.loads(m.group(2))['__gzip__'])))
    propres, change, fondus, conflits = [], [], [], []
    for nom, code in list(modules.items()):
        a, b = ancien(nom, base), actuel(nom)
        if b is None or a is None:
            continue
        neuf = adapte(nom, b)
        if neuf == code:
            continue
        vieux = adapte(nom, a)
        if vieux != code:
            if vieux == neuf:
                propres.append(nom)
                continue
            neuf = fusionne(code, vieux, neuf)      # réglages de Convergence + changements du dépôt depuis `--base`
            if neuf is None:
                conflits.append(nom)
                continue
            if neuf == code:
                continue
            fondus.append(nom)
            modules[nom] = neuf
            continue
        modules[nom] = neuf
        change.append(nom)
    ajout, reste = [], set().union(*[imports(n, modules[n]) for n in change + fondus]) if change or fondus else set()
    while reste:
        n = reste.pop()
        if n in modules:
            continue
        code = actuel(n)
        if code is None:
            sys.exit(f'module introuvable : {n}')
        modules[n] = adapte(n, code)
        ajout.append(n)
        reste |= imports(n, modules[n])
    print('mis à jour :', ', '.join(change) or 'aucun')
    print('fusionnés  :', ', '.join(fondus) or 'aucun')
    print('conflits   :', ', '.join(conflits) or 'aucun')
    print('ajoutés    :', ', '.join(ajout) or 'aucun')
    print('propres à Convergence, laissés tels quels :', ', '.join(propres) or 'aucun')
    if '--ecrire' in sys.argv and (change or fondus):
        brut = json.dumps(modules, ensure_ascii=False, separators=(',', ':')).encode('utf8')
        pack = json.dumps({'__gzip__': base64.b64encode(gzip.compress(brut, 9, mtime=0)).decode()}, separators=(',', ':'))
        page = page[:m.start(2)] + pack + page[m.end(2):]
        open(PAGE, 'w', encoding='utf8').write(page)
        print('page écrite :', len(page) // 1024, 'Ko')


main()
