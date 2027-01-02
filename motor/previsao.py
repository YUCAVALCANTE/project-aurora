"""Aurora: previsão da noite de hoje (19h a 1h de Brasília) para sete cidades.

Fontes: GPS da estação BRFT pela NOAA (NCN/CORS), estações da RBMC pelo IBGE quando disponíveis,
Sol e magnetismo pela NOAA/SWPC, vento solar em tempo real (RTSW).
Uso: python previsao.py saida.json [AAAA-MM-DD]
"""
import sys, os, io, json, gzip, zipfile, time, datetime as D
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests, hatanaka
from roti import dia
AQ = os.path.dirname(os.path.abspath(__file__)); CACHE = os.path.join(AQ, 'cache')
S3 = 'https://noaa-cors-pds.s3.amazonaws.com/rinex'; SW = 'https://services.swpc.noaa.gov'
IB = 'https://geoftp.ibge.gov.br/informacoes_sobre_posicionamento_geodesico/rbmc/dados'
UM = D.timedelta(1); ses = requests.Session()

def pega(u, tent=3, espera=60):
    for k in range(tent):
        try:
            r = ses.get(u, timeout=espera)
            if r.status_code == 200: return r.content
            if r.status_code in (403, 404): return None
        except requests.RequestException: pass
        time.sleep(1 + 2 * k)
    return None

def brft(d):
    """um dia de Fortaleza, 288 x 6; junta os arquivos de hora em hora se o do dia ainda não saiu"""
    y, j = d.year, d.timetuple().tm_yday; yy = f'{y % 100:02d}'; b = f'{S3}/{y}/{j:03d}'
    n = pega(f'{b}/brdc{j:03d}0.{yy}n.gz')
    if not n: return None, False
    n = gzip.decompress(n).decode('latin1'); dow = d.isoweekday() % 7
    o = pega(f'{b}/brft/brft{j:03d}0.{yy}d.gz')
    if o: return dia(hatanaka.decompress(gzip.decompress(o)).decode('latin1'), n, dow)[0], True
    t = None
    with ThreadPoolExecutor(6) as p: H = list(p.map(lambda h: pega(f'{b}/brft/brft{j:03d}{h}.{yy}d.gz'), 'abcdefghijklmnopqrstuvwx'))
    for o in H:
        if not o: continue
        try: r = dia(hatanaka.decompress(gzip.decompress(o)).decode('latin1'), n, dow)[0]
        except Exception: continue
        t = r if t is None else np.where(r[:, :1] > t[:, :1], r, t)
    return t, False

def rbmc(e, d):
    y, j = d.year, d.timetuple().tm_yday; z = pega(f'{IB}/{y}/{j:03d}/{e}{j:03d}1.zip', 2, 40)
    if not z: return None, False
    z = zipfile.ZipFile(io.BytesIO(z)); nm = {k[-1].lower(): k for k in z.namelist()}
    o = z.read(nm.get('o') or nm['d']); o = o if 'o' in nm else hatanaka.decompress(o)
    return dia(o.decode('latin1'), z.read(nm['n']).decode('latin1'), d.isoweekday() % 7)[0], True

def dias(e, ds):
    os.makedirs(CACHE, exist_ok=True)
    def um(d):
        f = f'{CACHE}/{e}{d:%Y%m%d}.npy'
        if os.path.exists(f): return d, np.load(f)
        try: a, inteiro = brft(d) if e == 'brft' else rbmc(e, d)
        except Exception as x: print('falhou', e, d, repr(x)[:80], file=sys.stderr); return d, None
        if a is not None and inteiro: np.save(f, a)
        return d, a
    with ThreadPoolExecutor(6) as p: return {d: a for d, a in p.map(um, ds) if a is not None}

def noite(dd, d):
    """minutos da noite com 2 ou mais satélites tremendo, tremor médio e as seis horas"""
    if d not in dd or d + UM not in dd: return None
    w = np.vstack([dd[d][264:], dd[d + UM][:48]]); ok = w[:, 0] >= 3
    if ok.mean() < .7: return None
    h = []
    for k in range(6):
        s = slice(12 * k, 12 * k + 12); q = ok[s]
        h.append(round(float(5 * (w[s][q, 4] >= 2).sum() / q.mean())) if q.mean() > .5 else None)
    return float(5 * (w[ok, 4] >= 2).sum() / ok.mean()), float(w[ok, 1].mean()), h

def js(u):
    b = pega(u)
    try: return json.loads(b) if b else None
    except ValueError: return None

def espaco(hoje):
    """as mesmas medidas do treino: fluxo solar de ontem e médias; magnetismo e vento solar até as 16h de Brasília"""
    fim = D.datetime(hoje.year, hoje.month, hoje.day, 19); o = {}; t = lambda s: D.datetime.fromisoformat(s[:19].replace(' ', 'T'))
    F = {}
    for r in js(f'{SW}/json/f107_cm_flux.json') or []:
        if r['reporting_schedule'] == 'Noon': F[t(r['time_tag']).date()] = float(r['flux'])
    for r in js(f'{SW}/products/10cm-flux-30-day.json') or []: F.setdefault(t(r['time_tag']).date(), float(r['flux']))
    v = lambda n: [F[d] for d in (hoje - k * UM for k in range(1, n + 1)) if d in F]
    if F:
        o['f1'] = F.get(hoje - UM, v(5)[0] if v(5) else None); o['f27'] = float(np.mean(v(27)))
        M = [r['f10.7'] for r in (js(f'{SW}/json/solar-cycle/observed-solar-cycle-indices.json') or [])[-3:] if r['f10.7'] > 0]
        o['f81'] = float(np.mean(M)) if M else o['f27']
    def jan(L, k, h): return [float(r[k]) for r in L or [] if r.get(k) is not None and fim - D.timedelta(hours=h) <= t(r['time_tag']) < fim]
    K = js(f'{SW}/products/noaa-planetary-k-index.json')
    if jan(K, 'Kp', 24): o['kp24'] = 10 * max(jan(K, 'Kp', 24)); o['kp8'] = 10 * float(np.mean(jan(K, 'Kp', 8) or jan(K, 'Kp', 24)))
    x = jan(js(f'{SW}/products/kyoto-dst.json'), 'dst', 24)
    if x: o['dst24'] = min(x)
    for a, n, k in (('mag', 'bz24', 'bz_gsm'), ('wind', 'v24', 'proton_speed')):
        x = jan(js(f'{SW}/json/rtsw/rtsw_{a}_1m.json'), k, 24)
        if x: o[n] = float(np.mean(x))
    return {k: v for k, v in o.items() if v is not None}

sig = lambda x: 1 / (1 + np.exp(-x)); silu = lambda x: x * sig(x)
def rede(P, n, x, f):
    """GRU + duas camadas, só com numpy; x 27 x 6, f medidas do dia"""
    h = np.zeros(P[f'{n}.g.weight_hh_l0'].shape[1]); wi, wh, bi, bh = (P[f'{n}.g.{k}_l0'] for k in ('weight_ih', 'weight_hh', 'bias_ih', 'bias_hh'))
    for v in x:
        a = np.split(wi @ v + bi, 3); b = np.split(wh @ h + bh, 3); r, z = sig(a[0] + b[0]), sig(a[1] + b[1]); h = (1 - z) * np.tanh(a[2] + r * b[2]) + z * h
    y = np.concatenate([h, f])
    for k in (0, 3): y = silu(P[f'{n}.f.{k}.weight'] @ y + P[f'{n}.f.{k}.bias'])
    return sig((P[f'{n}.o.weight'] @ y + P[f'{n}.o.bias'])[:7])

def canal(N):
    o = np.zeros((27, 3))
    for i, n in enumerate(N): o[i] = (0, 0, 1) if n is None else (np.log1p(n[0]) / 3, n[1] * 2, 0)
    return o

def main(saida, hoje):
    P = np.load(f'{AQ}/pesos.npz'); C = json.load(open(f'{AQ}/cidades.json')); ordem = [str(k) for k in P['entradas']]
    antes = [hoje - k * UM for k in range(27, 0, -1)]; busca = antes + [hoje]
    esp = espaco(hoje); dd = {'brft': dias('brft', busca)}
    # a RBMC só é consultada se o dia de ontem já estiver publicado
    vivo = pega(f'{IB}/{(hoje - UM).year}/{(hoje - UM).timetuple().tm_yday:03d}/', 2, 30) is not None
    R = []; bf = [noite(dd['brft'], d) for d in antes]; a = 2 * np.pi * hoje.timetuple().tm_yday / 365.25
    if sum(n is not None for n in bf) < 5 and not vivo: raise SystemExit('sem medidas recentes: não publico previsão')
    for c in C:
        e = c['est']
        if e != 'brft' and vivo: dd[e] = dias(e, busca)
        pr = [noite(dd[e], d) for d in antes] if e in dd else [None] * 27; com = pr[-1] is not None
        x = np.hstack([canal(pr), canal(bf)]); f = dict(esp, s1=np.sin(a), c1=np.cos(a), s2=np.sin(2 * a), c2=np.cos(2 * a), lat=c['lat'], lon=c['lon'])
        fv = np.array([(f[k] - m) / s if k in f else 0. for k, m, s in zip(ordem, P['media'], P['desvio'])])
        p = np.mean([rede(P, n, x, fv) for n in range(int(P['redes']))], 0)
        R.append(dict(id=c['id'], noite=round(float(p[0]), 3), horas=[round(float(v), 3) for v in p[1:]], estacao=com,
                      ontem=None if pr[-1] is None else dict(minutos=round(pr[-1][0]), horas=pr[-1][2])))
    S = dict(data=str(hoje), feito=D.datetime.now(D.timezone.utc).isoformat(timespec='minutes'), sol={k: round(v, 1) for k, v in esp.items()}, noites_fortaleza=sum(n is not None for n in bf), cidades=R,
             fortaleza=[dict(data=str(d), minutos=None if n is None else round(n[0])) for d, n in list(zip(antes, bf))[-14:]])
    json.dump(S, open(saida, 'w'), ensure_ascii=False, separators=(',', ':')); print(json.dumps(S, ensure_ascii=False)[:1500])

if __name__ == '__main__':
    main(sys.argv[1], D.date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else (D.datetime.now(D.timezone.utc) - D.timedelta(hours=3)).date())
