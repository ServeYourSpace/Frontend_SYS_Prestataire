// Valeur mutable partagée : dit au Stack Navigator dans quel sens
// glisser la PROCHAINE transition, indépendamment de l'historique push/pop.
export const NavDirection = { current: 1 }; // 1 = arrive depuis la droite, -1 = depuis la gauche
