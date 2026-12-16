const publicVariants = ['harbor-108', 'central-52', 'heart-5'];

export function publicRoutes(routes) {
  return publicVariants.map(id => routes.find(route => route.variantId === id)).filter(Boolean);
}
