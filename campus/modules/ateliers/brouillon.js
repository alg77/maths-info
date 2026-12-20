import {exiger, VERSION} from '../../contrat/v1/contrat.js';
// Projection locale stricte. Ni album, ni autre création, ni classe. Pas de dépôt.
export function brouillon(s, type, studentId){
 const h=type==='hoshi',o=h?s.h:s.p;
 if(!h && type!=='pixel')throw Error('Choisis Hoshi ou Pixel.');
 const math=h?{vertices:o.v.flat(),pin:o.pin,height:o.height,kind:o.kind,card:o.card,rod:o.rod,paper:o.paper,linear:o.linear,weight:o.weight,weight2:o.weight2,level:o.level,level2:o.level2,corner:o.corner,corner2:o.corner2,support:o.support,radius:o.radius,rise:o.rise,faces:o.faces}
 :{width:o.n,height:o.lines||o.n,mm:o.mm,rows:o.rows,cols:o.cols};
 return exiger('creation',{schemaVersion:VERSION,creationId:o.id,activityId:type+'-matsuri',studentId,
  title:o.title.trim()||'Projet',creationType:h?'lantern':'pixel-art',
  mathematicalParameters:math,artisticParameters:h?{tint:o.tint}:{cells:o.cells},
  preview:null,assets:[],validationStatus:'draft'});
}
