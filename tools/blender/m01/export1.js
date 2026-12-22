(i=>{ // un objet de window.__L → base64 (positions monde, normales monde, uv, couleurs, indices, groupes)
const T=window.__T,o=window.__L[i],g=o.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,c=g.attributes.color,N=p.count;o.updateWorldMatrix(true,false);
const inst=o.isInstancedMesh?o.count:1,P=[],Q=[],U=[],C=[],I=[],G=[];const M=new T.Matrix4(),W=new T.Matrix4(),k=new T.Matrix3(),v=new T.Vector3();const w=o.isSkinnedMesh;
const idx=g.index?Array.from(g.index.array):Array.from({length:N},(_,j)=>j);
for(let t=0;t<inst;t++){W.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(t,M);W.multiply(M);}k.getNormalMatrix(W);const f=W.determinant()<0,b=P.length/3;
 for(let j=0;j<N;j++){v.fromBufferAttribute(p,j).applyMatrix4(W);P.push(v.x,v.y,v.z);if(n)v.fromBufferAttribute(n,j).applyMatrix3(k).normalize();else v.set(0,0,0);Q.push(v.x,v.y,v.z);if(u)U.push(u.getX(j),u.getY(j));if(c)C.push(c.getX(j),c.getY(j),c.getZ(j));}
 for(let j=0;j<idx.length;j+=3)f?I.push(idx[j]+b,idx[j+2]+b,idx[j+1]+b):I.push(idx[j]+b,idx[j+1]+b,idx[j+2]+b);
 if(Array.isArray(o.material))for(const q of g.groups)G.push([b*0+t*idx.length+q.start,q.count,q.materialIndex]);}
const e=(a,K)=>{const b=new Uint8Array(new K(a).buffer);let s='';for(let j=0;j<b.length;j+=32768)s+=String.fromCharCode.apply(null,b.subarray(j,j+32768));return btoa(s);};
return {p:e(P,Float32Array),n:e(Q,Float32Array),u:U.length?e(U,Float32Array):null,c:C.length?e(C,Float32Array):null,i:e(I,Uint32Array),g:G};})(IDX)
