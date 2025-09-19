export const formatPrice = (price: number): string => {
  // Ajouter des points de séparation pour les milliers
  const formattedPrice = price.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedPrice} FCFA`;
};

