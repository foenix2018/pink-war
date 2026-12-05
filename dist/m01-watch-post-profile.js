// Silhouette profiles for the off-map Vesper watch posts. No gameplay or collision.
export function watchMastProfile(height){
  const sections=[{y:-.8,half:2.55},{y:height*.24,half:2.13},
    {y:height*.49,half:1.75},{y:height*.72,half:1.60},{y:height-1.6,half:1.49}];
  const corner=(s,sx,sz)=>[sx*s.half,s.y,sz*s.half];
  const legs=[],braces=[],rings=[];
  for(const [a,b] of sections.slice(0,-1).map((s,i)=>[s,sections[i+1]])){
    for(const sx of [-1,1])for(const sz of [-1,1]){
      legs.push([corner(a,sx,sz),corner(b,sx,sz),.22,.16]);
      braces.push([corner(a,sx,sz),corner(b,-sx,sz),.09,.075]);
      braces.push([corner(a,sx,sz),corner(b,sx,-sz),.09,.075]);
    }
    for(const side of [-1,1]){
      rings.push([corner(b,-1,side),corner(b,1,side),.085,.085]);
      rings.push([corner(b,side,-1),corner(b,side,1),.085,.085]);
    }
  }
  const cap=[
    {y:height-1.7,r:2.05},{y:height-1.46,r:2.93},
    {y:height-.81,r:3.22},{y:height+.17,r:3.11},
    {y:height+.86,r:2.58},{y:height+1.06,r:1.8}
  ];
  return {sections,legs,braces,rings,cap};
}
