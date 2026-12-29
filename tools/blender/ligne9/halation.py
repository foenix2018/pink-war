# Diffusion locale sur des nappes de brume. Un lot additif par secteur.
def bloom(p,u,v,c,k=1):
    p=V(p)
    points,faces,colors=groups[zone,'halo']
    start=len(points)
    for r,f in [(0,1),(.2,.58),(.46,.19),(1,0)]:
        for i in range(10):
            a=tau*i/10
            x,y,z=p+(u*cos(a)+v*sin(a))*r
            points.append((x,-z,y))
            colors.append(''.join('%02x'%min(255,round(ch*k*f))for ch in bytes.fromhex(c[1:])))
    for i in range(10):
        j=(i+1)%10
        faces.append([start,start+10+i,start+10+j])
        for off in [start+10,start+20]:faces.append([off+i,off+10+i,off+10+j,off+j])
zone='rue'
for s in [-1,1]:
    bloom((s*5.45,7.13,-84.74),X*2.7,Y*4.4,honey,.88)
    bloom((s*2.92,7.47,-89.33),X*1.72,Y*1.18,ice,1.23)
    for z in [-86,-88,-89]:
        bloom((s*3,4.23,z),X*.38,Z*1.87,ice,.87)
bloom((0,8,-86.74),X*5.78,Y*1.62,honey,.78)
zone='escalier'
for s in [-1,1]:
    for j in range(4):bloom((2.83*s,5.99,-83+j*3),Z*1.89,Y*2.47,ice,.92)
zone='hall'
for x in [-12,-6,0,6,12]:bloom((x,3.35,-56.34),X*3.86,Y*1.83,honey,.99)
for zone,along,cross,ss,c in [('couloir1',0,0,[-46,-42,-33,-29,-21],ice),('couloir2',1,-20,[4,12,16,24,28,36],honey),('couloirE',0,84,[4,12,16,24],ice),('couloirEcluse',0,-76,[53.3,59.1,62],honey),('cerbere-corridor',1,78,[45,50],hot)]:
    for s in ss:
        for j in [-1,1]:
            x,z=(s,cross+j*1.42) if along else (cross+j*1.42,s)
            bloom((x,R[zone]['ceiling']-.63,z), (Z if along else X)*1.24,Y*1.15,c,.92)
zone='halles'
for z in [-27,-17]:
    for x in [57.2,74.8]:
        bloom((x,3.3,z),Z*5.53,Y*6.37,ice,1.3)
        bloom((x,-.55,z),Z*5,X*3,ice,1.4)
for x,z in [(51,-20),(79,-20),(51,-44),(87,0)]:bloom((x,4.64,z),Z*3.12,Y*4.23,honey,.89)
zone='quai'
for x in [38,56,74,89]:
    bloom((x+.24,3.94,40.5),Z*4,Y*1.8,honey,1.06)
    bloom((x-.24,3.94,40.5),Z*4,Y*1.8,honey,1.06)
for x in range(34,94,12):
    bloom((x,5.27,48),Z*5,Y*4,ice,1.19)
zone='pompes'
for z in [26,36,46]:bloom((-84.5,5.25,z),Z*4.2,Y*3.64,ice,1.16)
zone='sas'
for z in [64.78,77.22]:
    for x in [-88,-81,-74,-66]:bloom((x,4.2,z),X*2.57,Y*5.17,honey)
zone='chambre'
for i in range(8):
    a=tau*i/8
    bloom((-10+4.3*cos(a),6.32,80+4.3*sin(a)),(X*sin(a)-Z*cos(a))*4.35,Y*6.47,phase,1.22)
zone='cerbere-arena'
for x in [57.13,63.14,69.14,75.15]:
    for s in [-1,1]:bloom((x,5,81.5+s*10),Z*3.63,Y*4.83,hot)
for zone,p,u,v,c in [
 ('abri',(95.48,2.28,15),Z*3.2,Y*1.4,honey),
 ('local',(24,2.31,-61.3),Z*2,Y*1.54,ice),
 ('secours',(13.41,2.22,-36),Z*3.6,Y*1.9,ice),
 ('ventilation',(-18,3.3,45.23),X*4,Y*2,ice),
 ('orme',(32,2.3,84.6),X*6,Y*2.1,honey),
 ('cabine',(49.52,2.25,86),Z*2.8,Y*1.4,ice)]:bloom(p,u,v,c)
