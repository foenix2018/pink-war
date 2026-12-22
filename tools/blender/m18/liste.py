import sys;from prep import *
for q in META:
    z='/'.join(q['anc'][1:3])
    if sys.argv[1] in z and (len(sys.argv)<3 or q['i'] in range(int(sys.argv[2]),int(sys.argv[3]))):
        a=q['mat'];P=np.load(f"src/{q['i']}.npz");p=P['p'][P['i']];ar=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1).sum()/2;b=q['box'];print(q['i'],q['name'][:12],a['type'][4:5],''.join('%02x'%int(x*255) for x in srgb(a['c'])),round(a.get('r') or 0,2),round(a.get('m') or 0,2),'M%d'%a['map'] if a['map']>=0 else '','T%.2f'%a['o'] if a['t'] else '',q['tri'],'%.0fm²'%ar,*('%.1f:%.1f'%(b[0][k],b[1][k]) for k in range(3)))
