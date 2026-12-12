export function plannedSasPractical(p){
 if(p.sector!=='access'||p.link)return null;
 const w=p.rot?p.d:p.w,d=p.rot?p.w:p.d;
 const rear=-d*.35,side=w*.24;
 // A ground-anchored column stays over the rear quarter of its own work island.
 return {w,d,foot:[side,.065,rear],head:[side,2.13,rear+.27],body:[side,2.14,rear+.37],arm:[side,2.02,rear-.025],cable:[side-.081,.16,rear+.051],amber:p.kind!=='control'};
}
export function attachSasPractical(p,{top,B,bar,light,F}){
 const secondary=['archives','medical','maintenance','tunnel','evac'].includes(p.sector)&&!p.link;
 const q=plannedSasPractical(secondary?{...p,sector:'access'}:p);
 if(q&&secondary){q.amber=p.sector!=='medical';B=top;}if(!q)return false;
 const [u,h,z]=q.body,[f,,r]=q.foot;
 top(f,.06,r,.34,.12,.32,'dark');
 B(f,1.02,r,.116,1.98,.110,'dark');
 top(f,.26,r,.16,.37,.14,'steel');
 bar([f,1.73,r],q.arm,.046,'steel');
 bar([f,2.01,r],q.head,.064,'steel');
 bar(q.cable,[f-.081,1.99,r+.051],.028,'rubber');
 for(const a of [.39,.92,1.51])top(f-.045,a,r+.049,.144,.059,.145,'steel');
 top(u,h,z,.56,.154,.34,'dark');
 top(u,h+.061,z+.04,.65,.055,.38,'dark');
 top(u,h-.065,z+.042,.45,.046,.16,q.amber?'warm':'blue');
 light?.(...F(u,h-.15,z+.04),q.amber?0xffbe86:0xbbd8ed,q.amber?105:79,8.5);
 return true;
}
