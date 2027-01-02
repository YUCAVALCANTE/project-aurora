"""Tremor do sinal (ROTI) a cada 5 min, a partir de um dia de RINEX 2 (GPS, L1/L2)."""
import numpy as np, hatanaka, re, math
C=299792458.; F1=1575.42e6; F2=1227.60e6; K=1/(40.308e16)*(F1**2*F2**2)/(F1**2-F2**2)
L1M=C/F1; L2M=C/F2; GM=3.986005e14; WE=7.2921151467e-5
def fl(s):
    s=s.strip().replace('D','E').replace('d','e')
    try: return float(s) if s else 0.
    except ValueError: return 0.
def nav(txt):
    L=txt.split('\n'); i=next(k for k,l in enumerate(L) if 'END OF HEADER' in l)+1; eph={}
    while i+7<len(L):
        a=L[i]
        try: prn=int(a[:2]); hh=int(a[11:14])*3600+int(a[14:17])*60
        except ValueError: i+=1; continue
        v=[]
        for k in range(1,8):
            l=L[i+k].ljust(80); v+=[fl(l[3+19*j:22+19*j]) for j in range(4)]
        eph.setdefault(prn,[]).append(v); i+=8
    return eph
def satpos(v,t):
    _,crs,dn,m0,cuc,e,cus,sqa,toe,cic,om0,cis,i0,crc,w,omd,idot=v[:17]
    a=sqa*sqa; tk=(t-toe+302400)%604800-302400
    M=m0+(math.sqrt(GM/a**3)+dn)*tk; E=M
    for _ in range(8): E=M+e*np.sin(E)
    nu=np.arctan2(math.sqrt(1-e*e)*np.sin(E),np.cos(E)-e); p=nu+w
    u=p+cuc*np.cos(2*p)+cus*np.sin(2*p); r=a*(1-e*np.cos(E))+crc*np.cos(2*p)+crs*np.sin(2*p)
    inc=i0+idot*tk+cic*np.cos(2*p)+cis*np.sin(2*p); O=om0+(omd-WE)*tk-WE*toe
    x,y=r*np.cos(u),r*np.sin(u)
    return np.stack([x*np.cos(O)-y*np.cos(inc)*np.sin(O),x*np.sin(O)+y*np.cos(inc)*np.cos(O),y*np.sin(inc)],-1)
def obs(txt,step=30):
    """devolve L1,L2 [2880,32] e a posição da antena"""
    L=txt.split('\n'); ty=[]; pos=None; i=0; nt=0
    while 'END OF HEADER' not in L[i]:
        l=L[i]
        if '# / TYPES OF OBSERV' in l:
            if l[:6].strip(): nt=int(l[:6])
            ty+=l[6:60].split()
        elif 'APPROX POSITION' in l: pos=np.array([float(x) for x in l[:60].split()[:3]])
        elif 'RINEX VERSION' in l and l.strip()[0]!='2': raise ValueError('rinex '+l[:9])
        i+=1
    i+=1; i1,i2=ty.index('L1'),ty.index('L2'); nl=(nt+4)//5; n=86400//step
    A=np.full((n,32),np.nan); B=A.copy(); N=len(L)
    def g(j,k):
        l=L[j+k//5]; c=(k%5)*16
        try: return float(l[c:c+14])
        except ValueError: return np.nan
    while i<N:
        l=L[i]
        if len(l)<32: i+=1; continue
        try: fg=int(l[28]); ns=int(l[29:32])
        except ValueError: i+=1; continue
        if fg>1: i+=1+ns; continue
        try: s=int(l[10:12])*3600+int(l[13:15])*60+float(l[15:26])
        except ValueError: i+=1; continue
        q=l[32:68].ljust(36); i+=1
        for _ in range((ns-1)//12): q+=L[i][32:68].ljust(36); i+=1
        k=round(s/step)
        if abs(s-k*step)<.2 and k<n:
            for m in range(ns):
                sv=q[3*m:3*m+3]
                if sv[0] in 'G ' and sv[1:].strip().isdigit():
                    p=int(sv[1:])
                    if 1<=p<=32:
                        a,b=g(i+m*nl,i1),g(i+m*nl,i2)
                        if a and b: A[k,p-1]=a;B[k,p-1]=b
        i+=ns*nl
    return A,B,pos
def dia(otxt,ntxt,dow,emin=30,step=30):
    """288 x 6: satélites usados, média, mediana, 2o maior, nº>0,5, nº>1 (ROTI em TECU/min)"""
    A,B,pos=obs(otxt,step); eph=nav(ntxt); n=A.shape[0]; t=np.arange(n)*step+dow*86400.
    R=np.linalg.norm(pos); up=pos/R  # geocêntrico: erro <0,2 grau, basta para a máscara
    el=np.full(A.shape,np.nan)
    for p,v in eph.items():
        if not 1<=p<=32: continue
        toe=np.array([x[8] for x in v]); d=np.abs((t[:,None]-toe+302400)%604800-302400); j=d.argmin(1)
        for k in np.unique(j):
            s=(j==k)&(d[np.arange(n),j]<14400)
            if s.any():
                x=satpos(v[k],t[s])-pos; el[s,p-1]=np.degrees(np.arcsin((x@up)/np.linalg.norm(x,axis=1)))
    tec=(A*L1M-B*L2M)*K; rot=np.full(A.shape,np.nan); rot[1:]=(tec[1:]-tec[:-1])/(step/60)
    # salto de ciclo: salta a combinação sem ionosfera de ordem alta; aqui, corte simples
    rot[np.abs(rot)>15]=np.nan; rot[~(el>=emin)]=np.nan
    w=300//step; r=rot.reshape(288,w,32); ok=np.isfinite(r); c=ok.sum(1)
    with np.errstate(all='ignore'):
        m=np.where(ok,r,0).sum(1)/c; sd=np.sqrt(np.where(ok,(r-m[:,None])**2,0).sum(1)/c)
    sd[c<w*.8]=np.nan; o=np.zeros((288,6),'f4')
    for k in range(288):
        x=np.sort(sd[k][np.isfinite(sd[k])]); o[k,0]=len(x)
        if len(x)>=3: o[k,1:]=x.mean(),np.median(x),x[-2],(x>.5).sum(),(x>1).sum()
        else: o[k,1:]=np.nan
    return o,pos
