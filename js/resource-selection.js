export const defaultResourceTypes=['toilet','water'];
export const extraResourceTypes=['storage','shower','changing','transit'];

// Service choices are additive: a place appears when it offers at least one
// selected service. Clearing every choice leaves the route, without markers.
export function resourcesForSelection(resources,selected){
  return resources.filter(resource=>resource.services.some(service=>selected.has(service.type)));
}
export function toggleResourceType(selected,type){
  const next=new Set(selected);
  if(next.has(type))next.delete(type);else next.add(type);
  return next;
}
export function resourceSymbol(services){
  const types=[...new Set(services.map(service=>service.type))];
  const symbols={toilet:'廁',storage:'寄',changing:'衣',water:'水',shower:'浴',transit:'運'};
  return types.length>1?'⭐':symbols[types[0]]||'點';
}
