import numpy as np, wave
S=48000; N=60*S
g=np.random.default_rng(103)
pi=np.pi
dry=np.zeros((N,2)); send=np.zeros_like(dry)
def times(d):return np.arange(round(S*d))/S
def add(z,y,a,b=0,r=.32):
 i=round(z*S);j=min(N,i+len(y));k=max(i,0)
 if j<=k:return
 m=y[k-i:j-i,None]*a*np.array([np.sqrt((1-b)/2),np.sqrt((1+b)/2)])[None,:]
 dry[k:j]+=m
 send[k:j]+=r*m
def tone(n): return 440*2**((n-69)/12)
def smooth(u):
 x=np.clip(u,0,1);return x*x*(3-2*x)
def band(t,lo,hi):
 n=len(t)
 f=np.fft.rfftfreq(n,1/S);fil=np.exp(-(f/hi)**4)*(1-np.exp(-(f/lo)**4))
 a=np.fft.irfft(np.fft.rfft(g.normal(0,1,n))*fil,n=n)
 return a/np.std(a)
def felt(z,n,a,pan=0,tail=1.5,glass=False):
 t=times(tail+1.4);u=2*pi*tone(n)*t
 v=np.zeros_like(t)
 for k,amp in enumerate([1,.34,.17,.11,.072,.032,.024,.014],1):
  if glass and k not in (1,2,4):continue
  bend=(1+.000106*k*k) if not glass else [1,1,1.517,2,1.76][k]
  v+=amp*(np.sin(u*bend*k+.15)+.41*np.sin(u*k*bend*1.00167+.24))*np.exp(-t*(1.56+.47*(k-1))/tail)
 v*=smooth(t/.008)*smooth((t[-1]-t)/.45)
 add(z,v,a,pan,.44 if not glass else .64)
def velvet(z,ns,level):
 t=times(3.83)
 for k,n in enumerate(ns):
  u=2*pi*tone(n)*t
  for side in [-1,1]:
   w=u*(1+side*.0024)+.06*np.sin(2*pi*3.8*t+k)+g.random()*6.2
   v=np.sin(w)+.29*np.sin(2*w+.5)+.14*np.sin(3*w+.25)+.064*np.sin(5*w+.12)
   v*=smooth(t/(.42+.011*k))*(1-smooth((t-2.1)/1.7))*(.89+.11*np.sin(t*3.6+k))
   add(z+.022*k,v,level*(.71 if k>1 else 1),side*.62,.63)
def low(z,n,a,d):
 t=times(d+.26);u=2*pi*tone(n)*t
 v=np.sin(u)+.25*np.sin(u*2+.18)+.094*np.sin(u*3+.12)
 v*=smooth(t/.045)*(1-smooth((t-d+.05)/.3))*(.64+.36*np.exp(-3*t))
 add(z,v,a,0,.04)
def kick(z,a):
 t=times(.54)
 v=np.sin(2*pi*(49*t+2.95*(1-np.exp(-t*28))))*np.exp(-9.8*t)+.13*band(t,800,2700)*np.exp(-165*t)
 add(z,v*smooth(t/.0023)*smooth((t[-1]-t)/.06),a,0,.033)
def snap(z,a):
 t=times(.26)
 v=.55*band(t,1300,7600)*np.exp(-29*t)+np.sin(2*pi*204*t)*np.exp(-35*t)+.24*band(t,800,2100)*np.exp(-19*t)
 add(z,v*smooth(t/.002)*smooth((t[-1]-t)/.04),a,.13,.25)
def air(z,a,side):
 t=times(.13);add(z,band(t,6000,12300)*np.exp(-48*t)*smooth(t/.003)*smooth((t[-1]-t)/.04),a,side,.1)
def swell(z,a):
 t=times(1.99)
 for side in [-1,1]:
  v=band(t,560,2900)*(smooth(t/1.18)*(1-smooth((t-1.04)/.90)))**2
  add(z-1.19,v,a,side*.72,.47)
chords={'D':(38,[50,57,61,66,69]),'G':(31,[47,54,57,62,69]),'B':(35,[47,54,57,62,66]),'A':(33,[45,52,59,62,64]),'F':(30,[45,52,57,61,66]),'E':(28,[47,52,55,62,66]),'H':(33,[49,52,57,59,64]),'Z':(26,[45,50,54,61,64])}
progression='GD'+'BGDA'+'BGFH'+'EGDA'+'BGDH'+'GBFA'+'GDZ'
motifs=[
[(0,74,1),(1.5,76,.76),(2,78,.96)],[(0,81,1),(2,69,.53),(3,73,.55)],
[(0,78,1),(1,76,.62),(1.5,74,.73),(3,69,.51)],[(0,71,.93),(2,74,.77),(2.75,76,.56),(3,78,.65)],[(0,81,1),(1.5,78,.83),(2.5,76,.62)],[(0,73,.85),(1,74,.7),(1.5,76,.92)],
[(0,66,1),(1.5,69,.77),(2,71,.9),(3.5,73,.5)],[(0,74,.98),(1,78,.6),(2,81,.87),(3,78,.57)],[(0,73,.86),(1.5,69,.74),(2,66,.84)],[(0,64,.9),(1,69,.66),(2.5,73,.92),(3.5,76,.52)],
[(0,79,.89),(1.5,78,.68),(2,76,.72)],[(0,74,1),(2,71,.83),(3,69,.52)],[(0,66,.85),(1,69,.56),(2,74,1),(3.5,76,.45)],[(0,73,.93),(2,69,.69),(3,64,.56)],
[(0,71,1),(1.5,74,.82),(2,78,.79),(3.5,76,.59)],[(0,74,.93),(1.5,71,.68),(2.5,69,.77)],[(0,78,.89),(1,81,.82),(2.5,76,.85)],[(0,73,.76),(1.5,74,.59),(2,76,.91),(3.5,81,.51)],
[(0,83,.79),(1,81,.52),(1.5,78,.68),(3,74,.7)],[(0,78,.95),(1.5,76,.52),(2,74,.72),(3,69,.5)],[(0,73,1),(1,76,.78),(2,81,.74),(3.5,78,.45)],[(0,76,.8),(1,74,.62),(2,73,.76),(3,69,.62)],
[(0,71,.99),(1.5,74,.64),(2,76,.72)],[(0,78,.94),(1.5,69,.57),(2,73,.76)],[(0,74,.84)]]
for i,ch in enumerate(progression):
 z=i*2.4;section=(i-2)//4
 root,ns=chords[ch];a=[.84,.95,.68,1,1.05,.76,.8][section]
 velvet(z,ns,.049*a)
 low(z,root,.226*a,2.16 if section not in [1,3,4] else 1.27)
 if section in [1,3,4]:low(z+1.49,root+12,.139*a,.68)
 if i in [2,6,10,14,18,22]:
  swell(z,.016)
  for delay,n in enumerate([ns[0]+12,ns[2]+12,ns[3]+12]):felt(z+.036*delay,n,.035,.47-.4*delay,1.8,True)
 if i<24:
  for j in range(8):
   if section in [-1,0,2,5] and j not in [0,2,3,5,7]:continue
   if i==23 and j>4:continue
   n=ns[[0,2,1,3,2,1,4,3][j]]+(12 if section==0 and j in [2,5] else 0)
   felt(z+j*.30+.009*(j%2)+g.uniform(-.004,.004),n,.055*a*(1 if j%2==0 else .74),.44*np.cos(2.1*j),.62)
 for j,n,v in motifs[i]:
  felt(z+.6*j+.011,n,.119*v,-.126,1.5 if i!=24 else 2.32)
  if i in [2,3,4,9,10,13,17,18,21,22,24] and j==0:felt(z+.032,n+12,.026*v,.29,1.66,True)
 if section in (0,1,3,4):
  for t in ([0,2.50] if section==0 else [0,1.5,2.5] if section==1 else [0,1.5,2,3.5] if section==4 else [0,2,2.75]):
   if (i+3)%4==0 and t>2:continue
   kick(z+t*.6,.31*a*(.78 if t%1 else 1))
  for t in [1,3]:snap(z+t*.6+.008,.079*a)
  for k in range(8):
   if k%2==1 or section==4:air(z+k*.3,.024*a*(1 if k%2 else .64),(-1)**(k//2)*.35)
 elif section==2: kick(z,.15)
 elif i==22:kick(z,.23)
for t in (6.30,15.90,25.5,35.1,44.70):swell(t,.007)
for delay,amount in [(.3,.085),(.45,.083),(.9,.052)]:
 offset=int(delay*S);dry[offset:]+=send[:-offset,::-1]*amount
for side in (0,1):
 t=times(2.29);ir=band(t,130,5450)*np.exp(-3.15*t)*smooth(t/.054)
 ir*=.35/np.sqrt(np.sum(ir**2));fft_size=1<<22
 dry[:,side]+=np.fft.irfft(np.fft.rfft(send[:,side],fft_size)*np.fft.rfft(ir,fft_size),fft_size)[:N]
t=times(60)
dry*=smooth(t/.20)[:,None]*smooth((60-t)/1.77)[:,None]
out=np.tanh(1.54*dry)
print('peak & rms',np.max(np.abs(out)),np.sqrt(np.mean(out**2)))
with wave.open('score.wav','wb') as f:
 f.setnchannels(2);f.setsampwidth(2);f.setframerate(S);f.writeframes((np.clip(out,-.999,.999)*32767).astype('<i2').tobytes())
