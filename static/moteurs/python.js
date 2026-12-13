// Python, dans un fil à part : une boucle infinie ne bloque pas la page.
import { loadPyodide } from './python/pyodide.mjs';
const pret = loadPyodide({ indexURL: new URL('./python/', import.meta.url).href });
pret.then(() => postMessage({ t: 'pret' }), (e) => postMessage({ t: 'panne', m: String(e) }));
const LANCER = `
import sys, io, traceback
def _lancer(code, tests, entrees, emettre):
    class S(io.TextIOBase):
        def writable(self): return True
        def write(self, x): emettre(str(x)); return len(x)
    it = iter(entrees)
    def lire(q=''):
        if q: emettre(str(q))
        try: v = next(it)
        except StopIteration: raise EOFError("input() attend une ligne de plus dans la case Entrées") from None
        emettre(v + chr(10)); return v
    g = {'__name__': '__main__', 'input': lire}
    av = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = S()
    res = None
    try:
        exec(compile(code, 'programme', 'exec'), g)
        if tests:
            res = []
            for t in tests:
                try: res.append([t, bool(eval(t, g))])
                except Exception as e: res.append([t, False])
    except BaseException as e:
        l = [x.lineno for x in traceback.extract_tb(e.__traceback__) if x.filename == 'programme']
        n = e.lineno if isinstance(e, SyntaxError) else (l[-1] if l else None)
        emettre(('\\nLigne %s : ' % n if n else '\\n') + type(e).__name__ + ' : ' + (e.msg if isinstance(e, SyntaxError) else str(e)) + '\\n')
        res = False
    finally:
        sys.stdout, sys.stderr = av
    return res
`;

const TRACER = `
import sys, io, json, types, math, traceback
def _tortue():
    J = [[0, 0, False, '#f7f7f5', 2, 0, 0, None]]
    E = dict(x=0.0, y=0.0, a=0.0, bas=True, c='#f7f7f5', f='#f7f7f5', w=2)
    def n(v):
        if isinstance(v, (tuple, list)):
            return '#%02x%02x%02x' % tuple(int(max(0, min(1, q)) * 255) if max(v) <= 1 else int(q) for q in v)
        v = str(v)
        return {'black': '#f7f7f5', 'blue': '#6d8dff', 'navy': '#6d8dff'}.get(v, v)
    def pose(t=0, plus=None, trait=None):
        if len(J) < 20000: J.append([round(E['x'], 2), round(E['y'], 2), E['bas'] if trait is None else trait, E['c'], E['w'], E['a'], t, plus])
    def forward(d):
        E['x'] += d * math.cos(math.radians(E['a'])); E['y'] += d * math.sin(math.radians(E['a'])); pose()
    def backward(d): forward(-d)
    def left(d): E['a'] = (E['a'] + d) % 360; pose(trait=False)
    def right(d): left(-d)
    def goto(x, y=None):
        if y is None: x, y = x
        E['x'], E['y'] = x, y; pose()
    def setheading(a): E['a'] = a % 360; pose(trait=False)
    def home(): goto(0, 0); setheading(0)
    def penup(): E['bas'] = False
    def pendown(): E['bas'] = True
    def color(*c):
        if not c: return E['c'], E['f']
        if len(c) == 3: c = [c]
        E['c'] = n(c[0]); E['f'] = n(c[-1])
    def pencolor(*c): E['c'] = n(c if len(c) == 3 else c[0])
    def fillcolor(*c): E['f'] = n(c if len(c) == 3 else c[0])
    def width(w=None):
        if w is None: return E['w']
        E['w'] = w
    def circle(r, extent=360, steps=None):
        k = steps or max(8, int(abs(extent) / 8)); p = extent / k; d = 2 * r * math.sin(math.radians(p / 2))
        E['a'] += p / 2
        for _ in range(k):
            forward(d); E['a'] += p
        E['a'] -= p / 2; pose(trait=False)
    def dot(t=None, *c):
        av = E['c']
        if c: E['c'] = n(c[0])
        pose(3, t or E['w'] + 4, False); E['c'] = av
    def write(t, *a, **k): pose(4, str(t), False)
    m = types.ModuleType('turtle')
    f = dict(forward=forward, fd=forward, backward=backward, back=backward, bk=backward, left=left, lt=left, right=right, rt=right, goto=goto, setpos=goto, setposition=goto, setheading=setheading, seth=setheading, home=home, penup=penup, pu=penup, up=penup, pendown=pendown, pd=pendown, down=pendown, color=color, pencolor=pencolor, fillcolor=fillcolor, width=width, pensize=width, circle=circle, dot=dot, write=write,
        begin_fill=lambda: pose(1, None, False), end_fill=lambda: pose(2, E['f'], False), position=lambda: (E['x'], E['y']), pos=lambda: (E['x'], E['y']), xcor=lambda: E['x'], ycor=lambda: E['y'], heading=lambda: E['a'], setx=lambda v: goto(v, E['y']), sety=lambda v: goto(E['x'], v), distance=lambda x, y=None: math.hypot((x[0] if y is None else x) - E['x'], (x[1] if y is None else y) - E['y']), isdown=lambda: E['bas'])
    rien = lambda *a, **k: None
    for q in ('speed', 'hideturtle', 'ht', 'showturtle', 'st', 'done', 'mainloop', 'tracer', 'update', 'bgcolor', 'title', 'setup', 'shape', 'colormode', 'delay', 'exitonclick', 'clear', 'reset', 'screensize', 'shapesize'): f[q] = rien
    m.__dict__.update(f)
    class Turtle:
        def __init__(self, *a, **k): pass
        def __getattr__(self, q):
            if q in f: return f[q]
            raise AttributeError(q)
    m.Turtle = m.Pen = Turtle
    m.Screen = Turtle
    m.__all__ = list(f) + ['Turtle', 'Screen']
    sys.modules['turtle'] = m
    return J
def _tracer(code):
    J = _tortue(); B = io.StringIO(); pas = []; coupe = [False]
    def court(v):
        try: r = repr(v)
        except Exception: r = '?'
        return r if len(r) < 120 else r[:117] + '...'
    def vus(d): return {k: court(v) for k, v in list(d.items()) if not k.startswith('_') and not isinstance(v, (types.ModuleType, types.FunctionType, types.BuiltinFunctionType, type)) and k not in ('input',)}
    def suivre(fr, ev, arg):
        if fr.f_code.co_filename != 'programme': return None
        if ev == 'line':
            if len(pas) >= 1500:
                coupe[0] = True; sys.settrace(None); return None
            fn = fr.f_code.co_name
            dans = fn != '<module>'
            pas.append([fr.f_lineno, vus(fr.f_locals if dans else fr.f_globals), B.tell(), fn if dans and not fn.startswith('<') else None])
        return suivre
    def lire(q=''): raise EOFError('input')
    g = {'__name__': '__main__', 'input': lire}
    av = sys.stdout, sys.stderr; sys.stdout = sys.stderr = B; err = None
    try:
        c = compile(code, 'programme', 'exec')
        if 'turtle' not in code: sys.settrace(suivre)
        exec(c, g)
    except BaseException as e:
        sys.settrace(None)
        l = [x.lineno for x in traceback.extract_tb(e.__traceback__) if x.filename == 'programme']
        err = dict(type=type(e).__name__, texte=e.msg if isinstance(e, SyntaxError) else str(e), ligne=e.lineno if isinstance(e, SyntaxError) else (l[-1] if l else None))
    finally:
        sys.settrace(None); sys.stdout, sys.stderr = av
    return json.dumps(dict(pas=pas, sortie=B.getvalue()[:100000], tortue=J, erreur=err, coupe=coupe[0]))
`;
onmessage = async ({ data }) => {
  try {
    const py = await pret;
    if (data.trace) {
      if (!py.globals.has('_tracer')) py.runPython(TRACER);
      postMessage({ t: 'debut' });
      postMessage({ t: 'trace', r: py.globals.get('_tracer')(data.code) });
      return;
    }
    if (!py.globals.has('_lancer')) py.runPython(LANCER);
    let tampon = '';
    let dernier = 0;
    let total = 0;
    const vider = () => { if (tampon) postMessage({ t: 'sortie', m: tampon }); tampon = ''; dernier = Date.now(); };
    const f = py.globals.get('_lancer');
    postMessage({ t: 'debut' });
    const r = f(data.code, py.toPy(data.tests || []), py.toPy(data.entrees || []), (x) => { total += x.length; if (total > 200000) return; tampon += x; if (tampon.length > 2000 || Date.now() - dernier > 100) vider(); });
    vider();
    postMessage({ t: 'fin', r: r && r.toJs ? r.toJs() : r });
  } catch (e) { postMessage({ t: 'fin', r: false, m: String(e) }); }
};
