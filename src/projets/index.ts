import type { Projet } from './types';
import leGuily from './le-guily';
import serre from './serre';
import groundlink from './groundlink';
import budgetsheets from './budgetsheets';
import sentinelle from './sentinelle';
import labo from './labo';

// L’ordre de cette liste est l’ordre d’affichage sur le site.
export const projets: Projet[] = [leGuily, serre, groundlink, budgetsheets, sentinelle, labo];
