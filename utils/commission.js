import { useEffect, useState } from "react";
import customFetch from "./axios";

/**
 * Commission de la plateforme (comme inDrive) : retirée du crédit du prestataire
 * à la FIN de chaque mission. Le taux vient du backend (sys.commission.taux),
 * 20 % par défaut si le serveur ne répond pas.
 */
export const TAUX_PAR_DEFAUT = 0.2;
let tauxCache = null;

export function commissionPour(prix, taux = TAUX_PAR_DEFAUT) {
  return Math.round((Number(prix) || 0) * taux * 100) / 100;
}

/** Montant total de missions que le crédit couvre (ex. 200 DH à 20 % = 1 000 DH). */
export function missionsCouvertes(credit, taux = TAUX_PAR_DEFAUT) {
  if (!(credit > 0) || !(taux > 0)) return 0;
  return Math.floor(credit / taux);
}

export function useTauxCommission() {
  const [taux, setTaux] = useState(tauxCache ?? TAUX_PAR_DEFAUT);
  useEffect(() => {
    if (tauxCache != null) return undefined;
    let actif = true;
    customFetch
      .get("/api/utilisateur/commission")
      .then((r) => {
        const v = Number(r.data?.taux);
        if (v > 0 && v < 1) {
          tauxCache = v;
          if (actif) setTaux(v);
        }
      })
      .catch(() => {});
    return () => {
      actif = false;
    };
  }, []);
  return taux;
}
