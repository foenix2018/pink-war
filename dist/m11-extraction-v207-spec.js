export const isM11ExtractionSpan=i=>i>=18&&i<=20;
// Only rails on the original detached eastern approach; not the AEGIS platform rails.
export const isM11ExtractionRail=(a,b)=>[a,b].every(([x,y,z])=>x>98&&x<116&&y>=24.99&&y<=32.01&&z<-39&&z>-65);
export const isM11ExtractionCap=i=>i>=18&&i<=20;
