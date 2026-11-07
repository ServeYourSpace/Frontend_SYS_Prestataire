// Proposition actuellement affichée à l'écran (recherche côté client,
// négociation côté prestataire). Les notifications temps réel qui la
// concernent ne déclenchent pas de popup : l'écran montre déjà l'info.
let _focusedPropositionId = null;

export function setFocusedProposition(id) {
  _focusedPropositionId = id == null ? null : String(id);
}

export function clearFocusedProposition(id) {
  if (id == null || String(id) === _focusedPropositionId) {
    _focusedPropositionId = null;
  }
}

export function isPropositionFocused(id) {
  return id != null && _focusedPropositionId === String(id);
}
