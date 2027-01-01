"""python3 _tools/import_il.py ARCHIFY_DIRECTORY INCORRECTNESS_LOGIC_CHECKOUT

Use the diagram revision, never uncommitted Lean code or generated HTML scripts.
"""
import json
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from pygments import lex
from pygments.lexers import get_lexer_by_name
from pygments.token import Token

archive, checkout = map(Path, sys.argv[1:])
out = Path(__file__).resolve().parents[1] / 'assets/architecture/il'


def load(name):
    return json.loads((archive / (name + '.json')).read_text(encoding='utf8'))


def git(*args):
    return subprocess.check_output(['git', '-C', checkout, *args], text=True)


def highlight(lines):
    """Lex whole modules so nested comments and strings survive line breaks."""
    lexer = get_lexer_by_name('lean4', stripnl=False, ensurenl=False)
    result = [[]]
    palette = {Token.Comment: 'c', Token.Keyword: 'k', Token.Operator: 'o',
               Token.Literal: 's', Token.Name.Builtin: 'b', Token.Name.Function: 'f'}
    tactics = set('apply exact refine intro intros cases induction obtain rcases simp simpa rw rfl constructor assumption congr ext funext aesop omega decide unfold generalize subst change split have show suffices'.split())
    declaration = False
    for token, text in lex('\n'.join(lines), lexer):
        color = next((style for group, style in palette.items() if token in group), 't')
        if token in Token.Name:
            if declaration:
                color = 'f'
            elif text in tactics:
                color = 'b'
            elif text[:1].isupper():
                color = 'y'
        if text.strip() and token not in Token.Comment:
            declaration = text in {'def', 'theorem', 'lemma', 'structure', 'inductive', 'abbrev'}
        for i, part in enumerate(text.split('\n')):
            if i:
                result.append([])
            if part:
                row = result[-1]
                if row and row[-1][0] == color:
                    row[-1] += part
                else:
                    row.append(color + part)
    assert [''.join(t[1:] for t in row) for row in result] == lines
    return result


def geometry(data, nodes, edges):
    """Import only drawing primitives. Never copy scripts, styles or event handlers."""
    html = (archive / data['meta']['output']).read_text(encoding='utf8')
    start = html.index('<svg viewBox="0 0 ')
    svg = ET.fromstring(html[start:html.index('</svg>', start) + 6])
    attrs = set('class x y rx ry cx cy r width height dy d transform font-size text-anchor textLength lengthAdjust font-weight'.split())

    def shape(e):
        assert e.tag in {'rect', 'g', 'text', 'tspan', 'circle', 'ellipse', 'path'}
        return [e.tag, {k: v for k, v in e.items() if k in attrs}, e.text if e.tag in ('text', 'tspan') else '',
                [shape(c) for c in e if c.tag != 'title' and c.get('class') != 'archify-drilldown-mark']]

    width = int(svg.get('viewBox').split()[2])
    # The original centers this badge directly over the syntax → rules arrow.
    label = svg.find("g[@data-composition-frame-label='Proof system']")
    if label is not None:
        label.set('transform', 'translate(-70 0)')
        svg.find(".//g[@data-node-id='complete']/text[@class='t-muted']").text = 'Validity ⇒ proof¹'
    bounds = [shape(e) for e in svg if e.get('data-graph-role') in ('structural-frame', 'structural-frame-label') or 'lane' in e.get('class', '')]
    for n in nodes:
        node = svg.find(f".//g[@data-node-id='{n['id']}']")
        n['shape'] = shape(node)
    for e in edges:
        pair = f"[@data-edge-from='{e['from']}'][@data-edge-to='{e['to']}']"
        e['path'] = svg.find('.//path' + pair).get('d')
        e['caption'] = shape(svg.find('g' + pair))
    return {'width': width, 'height': int(float(svg.find('line[@class="grid-footer-rule"]').get('y1'))) + 10, 'bounds': bounds}


layers = ['foundations', 'semantics', 'logic', 'metatheory']
maps = {'overview': load('overview.architecture')}
maps.update({key: load('layer-' + key + '.architecture') for key in layers})
maps.update({key: load(key + '.workflow') for key in ['soundness', 'completeness']})
repo = maps['overview']['meta']['repository']
rev = repo['revision']
assert re.fullmatch('[0-9a-f]{40}', rev)
assert repo['url'] == 'https://github.com/AmirFaridi-2002/Incorrectness-Logic'
files = set(git('ls-tree', '-r', '--name-only', rev).splitlines())
decls = load('decls')
modules = {}
code = {}
views = {}
for key, data in maps.items():
    assert data['meta']['repository'] == repo
    nodes = data.get('components') or data['nodes']
    edges = data.get('connections') or data['edges']
    ids = {n['id'] for n in nodes}
    assert len(nodes) == len(ids)
    for edge in edges:
        assert {edge['from'], edge['to']} <= ids
    views[key] = {'nodes': nodes, 'edges': edges, **geometry(data, nodes, edges)}
    for n in nodes:
        for source in n.get('sources', []):
            assert source['path'] in files, source
        if key not in layers:
            continue
        name = n['id']
        path = n['sources'][0]['path']
        assert path.endswith('/' + name + '.lean')
        lines = git('show', rev + ':' + path).splitlines()
        # Archify's declaration index lacks line numbers. Join the pinned links by ID.
        html = (archive / ('code-' + name + '.html')).read_text(encoding='utf8')
        anchors = re.findall(r'<div class="decl" id="([^"]+)">.*?class="ln" href="([^"]+)"', html, re.S)
        index = []
        for (_, ident, kind), (anchor, url) in zip(decls[name], anchors, strict=True):
            prefix, number = url.rsplit('#L', 1)
            assert prefix == f"{repo['url']}/blob/{rev}/{path}" and anchor == ident
            assert 1 <= int(number) <= len(lines)
            # The original anchors often start at the documentation comment.
            start = int(number) - 1
            pattern = r'^\s*(?:@\[.*?\]\s*)?(?:(?:private|protected|noncomputable|public)\s+)*' + re.escape(kind) + r'\b'
            declaration = next(i for i in range(start, len(lines)) if re.match(pattern, lines[i]))
            index.append([ident, kind, declaration + 1])
        modules[name] = {'layer': key, 'path': path, 'index': index}
        code[name] = highlight(lines)
        n['explanation'] = n['explanation'].split('•')[0].strip()
        n.pop('drilldowns', None)
assert modules.keys() == decls.keys()
# Distinguish the paper statement from the stronger result used in the workflow.
explanations = {
    'soundness': {
        'h': 'Start with a proof tree for a command C at exit ε. Its leaves and last rule determine which validity lemmas are needed.',
        'ind': 'Induct on the proof tree, not on C. Each subtree yields a validity fact for a premise. Apply the semantic lemma for the last rule to those facts.',
        'valid': 'Take any target t in Q. The result supplies some starting store in P that reaches t at the specified exit. Different targets may require different starting stores.',
        'failA': 'If independence were read backwards, one could preserve x = 1 across an assignment of 0 to x. The formalization treats invariance as absence of dependence.',
        'failE': 'A family that inspects expression syntax can distinguish two expressions with the same value. The formalization uses value-coherent sections for the loop rule.',
    },
    'completeness': {
        'hyp': 'The paper version also assumes countability of X and finite support of Q. The extension completeOfWeakPre needs neither. W P means P depends on only finitely many names.',
        'size': 'Induct on the number of syntax nodes. Renaming a local body does not change its size, so the renamed body is still smaller than the enclosing block.',
        'img': 'The induction builds a derivation for the full set of reachable targets. This construction does not assume the requested triple is valid.',
        'cons': 'Validity gives Q ⊆ post. Consequence keeps the starting assertion and shrinks the derived postcondition to Q. This is the opposite of weakening a Hoare postcondition.',
        'nofresh': 'Without finite support, an assertion can depend on every name. An infinite supply of names alone does not justify the fresh-name step.',
    },
    'logic': {'Fig6': 'The Figure 6 example inlines calls and models squaring over unbounded integers. The target x = 1, y = 3 illustrates why keeping the correlation between variables matters.'},
    'overview': {'complete': 'Under the paper’s assumptions, a valid triple is derivable. The extension needs only infinitely many names, a natural-number embedding into the values and finite support of the precondition.'},
}
for key, texts in explanations.items():
    for node in views[key]['nodes']:
        if node['id'] in texts:
            node['explanation'] = texts[node['id']]
        if key == 'completeness' and node['id'] in ('hyp', 'cons'):
            node['href'] = 'code-Completeness.html#IL.Derivable.completeOfWeakPre'
            node['sources'] = [{'path': modules['Completeness']['path'], 'line': 23, 'end_line': 25}]
        if key == 'overview' and node['id'] == 'complete':
            node['sublabel'] = 'From validity to a derivation under support and supply assumptions'
# The generated tree groups tests and omits verification/Client. Include real files.
paths = [p for p in files if p.startswith(('IL/', 'Tests/', 'verification/')) and p.endswith(('.lean', '.py', '.csv'))]
paths.extend(s['path'] for n in load('files.tree')['nodes'] if n.get('parent') == 'docs' for s in n['sources'])
paths.extend(['IL.lean', 'ILTests.lean', 'ATTRIBUTION.md', 'VERIFICATION.md'])
assert set(paths) <= files
catalog = {'repo': repo, 'views': views, 'modules': modules, 'files': sorted(set(paths))}
out.mkdir(parents=True, exist_ok=True)
(out / 'LICENSE.txt').write_text(git('show', rev + ':LICENSE'), encoding='utf8')
for name, obj in [('catalog', catalog), ('source', code)]:
    (out / (name + '.json')).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
formatter = out.parents[2] / 'node_modules/.bin/prettier'
subprocess.run([formatter, '--write', out / 'catalog.json', out / 'source.json'], check=True, cwd=out.parents[2])
print(len(views), 'maps,', len(modules), 'modules,', sum(map(len, decls.values())), 'declarations')
