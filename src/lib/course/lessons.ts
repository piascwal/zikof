import type { Tone } from '../audio/engine'
import type { Instrument } from '../instruments'
import type { PitchClass } from '../music/notes'

/** Fondamentale et type : [4, 'min'] = mi mineur. La position jouée est la première proposée par l'écran Accords. */
export type LessonChord = [root: PitchClass, quality: string]

export type LessonStep =
  | { kind: 'tune' }
  | { kind: 'chord'; chord: LessonChord; tip: string }
  | { kind: 'change'; from: LessonChord; to: LessonChord; goal: number; tip: string }
  | { kind: 'band'; title: string; tip: string; bars: LessonChord[]; pattern: string; bpm: number; tone?: Tone; solo?: { root: PitchClass; mode: string; position: number } }
  | { kind: 'scale'; title: string; root: PitchClass; mode: string; position: number; bpm: number; tip: string }

export interface Lesson {
  id: string
  title: string
  /** Ce qu'on saura faire à la fin. */
  goal: string
  steps: LessonStep[]
}

export interface Level {
  title: string
  lessons: Lesson[]
}

const C: LessonChord = [0, 'maj']
const D: LessonChord = [2, 'maj']
const E: LessonChord = [4, 'maj']
const F: LessonChord = [5, 'maj']
const G: LessonChord = [7, 'maj']
const A: LessonChord = [9, 'maj']
const Em: LessonChord = [4, 'min']
const Am: LessonChord = [9, 'min']
const E5: LessonChord = [4, '5']
const F5: LessonChord = [5, '5']
const G5: LessonChord = [7, '5']
const A5: LessonChord = [9, '5']
const C5: LessonChord = [0, '5']
const D5: LessonChord = [2, '5']
const A7: LessonChord = [9, '7']
const C7: LessonChord = [0, '7']
const D7: LessonChord = [2, '7']
const E7: LessonChord = [4, '7']
const F7: LessonChord = [5, '7']
const G7: LessonChord = [7, '7']

/** Grille de blues de douze mesures. */
const blues = (one: LessonChord, four: LessonChord, five: LessonChord) => [one, one, one, one, four, four, one, one, five, four, one, five]

const GUITAR_COURSE: Level[] = [
  {
    title: 'Premiers sons',
    lessons: [
      {
        id: 'g-em',
        title: 'Ton premier accord',
        goal: 'Jouer mi mineur avec un batteur et un bassiste.',
        steps: [
          { kind: 'tune' },
          { kind: 'chord', chord: Em, tip: "Appuie juste derrière la barrette, du bout des doigts. Deux doigts suffisent, toutes les cordes sonnent." },
          { kind: 'band', title: 'Quatre coups par mesure', tip: "Gratte vers le bas sur chaque temps, en comptant 1, 2, 3, 4. Le poignet bouge, pas le bras.", bars: [Em], pattern: 'quarters', bpm: 70 },
        ],
      },
      {
        id: 'g-am',
        title: 'Deux accords qui s\'enchaînent',
        goal: 'Passer de mi mineur à la mineur sans t\'arrêter.',
        steps: [
          { kind: 'chord', chord: Am, tip: "Arrondis les doigts pour ne pas toucher la corde d'à côté. La corde grave ne se joue pas." },
          { kind: 'change', from: Em, to: Am, goal: 15, tip: "Tes deux doigts de mi mineur descendent ensemble d'une corde. Garde-les groupés." },
          { kind: 'band', title: 'Deux mesures chacun', tip: "Si tu rates un changement, laisse passer et reprends au premier temps. Le groupe ne t'attend pas, c'est le but.", bars: [Em, Em, Am, Am], pattern: 'quarters', bpm: 70 },
        ],
      },
      {
        id: 'g-power',
        title: 'Les power chords',
        goal: 'Jouer ton premier riff de rock, son saturé compris.',
        steps: [
          { kind: 'chord', chord: E5, tip: "Ne gratte que les trois cordes graves. Laisse l'index toucher les autres pour les faire taire." },
          { kind: 'chord', chord: A5, tip: "Exactement la même forme, une corde plus bas." },
          { kind: 'chord', chord: D5, tip: "Encore une corde plus bas, avec un doigt qui avance d'une case." },
          { kind: 'band', title: 'Le moteur du rock', tip: "Que des coups vers le bas, huit par mesure. Commence doucement : la régularité compte plus que la vitesse.", bars: [E5, E5, A5, D5], pattern: 'rock8', bpm: 90, tone: 'crunch' },
        ],
      },
    ],
  },
  {
    title: 'Les accords ouverts',
    lessons: [
      {
        id: 'g-d',
        title: 'Ré majeur',
        goal: 'Ajouter un accord lumineux, sur quatre cordes.',
        steps: [
          { kind: 'chord', chord: D, tip: "Gratte à partir de la corde de ré seulement. Les trois doigts forment un petit triangle." },
          { kind: 'change', from: Em, to: D, goal: 20, tip: "Regarde la forme d'arrivée avant de bouger, pas celle que tu quittes." },
          { kind: 'band', title: 'Mi mineur et ré', tip: "Lève la main un peu avant la fin de la mesure pour arriver à l'heure.", bars: [Em, Em, D, D], pattern: 'quarters', bpm: 80 },
        ],
      },
      {
        id: 'g-g',
        title: 'Sol majeur',
        goal: 'Tenir l\'accord le plus large, puis l\'enchaîner.',
        steps: [
          { kind: 'chord', chord: G, tip: "Pose d'abord les deux doigts des graves, puis celui de la corde aiguë. Toutes les cordes sonnent." },
          { kind: 'change', from: G, to: D, goal: 20, tip: "L'enchaînement le plus courant de la guitare. Décolle tous les doigts en même temps." },
          { kind: 'change', from: G, to: Em, goal: 25, tip: "La note de la corde de la est commune aux deux accords : laisse-la sonner." },
          { kind: 'band', title: 'Trois accords', tip: "Une mesure par accord, sauf ré qui dure deux mesures.", bars: [G, Em, D, D], pattern: 'quarters', bpm: 80 },
        ],
      },
      {
        id: 'g-c',
        title: 'Do majeur',
        goal: 'Jouer la suite de quatre accords de milliers de chansons.',
        steps: [
          { kind: 'chord', chord: C, tip: "Étire l'annulaire vers la corde de la. Vérifie que la corde de sol sonne bien à vide." },
          { kind: 'change', from: C, to: Am, goal: 25, tip: "Un seul doigt change de place, les deux autres restent posés." },
          { kind: 'change', from: C, to: G, goal: 20, tip: "Le plus dur des deux. Vise d'abord la corde grave, le reste suit." },
          { kind: 'band', title: 'Sol, ré, mi mineur, do', tip: "Quatre accords en boucle : tu sais maintenant accompagner beaucoup de chansons.", bars: [G, D, Em, C], pattern: 'quarters', bpm: 80 },
        ],
      },
      {
        id: 'g-strum',
        title: 'La rythmique qui va partout',
        goal: 'Gratter vers le bas et vers le haut sans perdre le tempo.',
        steps: [
          { kind: 'band', title: 'Aller et retour', tip: "La main descend sur le temps et remonte sur le « et ». Elle ne s'arrête jamais.", bars: [Em], pattern: 'downup', bpm: 70 },
          { kind: 'band', title: 'Bas, bas haut, haut bas haut', tip: "Même mouvement continu, mais la main passe à côté des cordes sur les points.", bars: [Em], pattern: 'pop', bpm: 70 },
          { kind: 'band', title: 'Avec les quatre accords', tip: "Le dernier coup vers le haut peut sonner à vide pendant que tu changes : personne ne l'entend.", bars: [G, D, Em, C], pattern: 'pop', bpm: 80 },
        ],
      },
    ],
  },
  {
    title: 'Jouer rock',
    lessons: [
      {
        id: 'g-aed',
        title: 'La, ré, mi',
        goal: 'Tenir les trois accords de base du rock\'n\'roll.',
        steps: [
          { kind: 'chord', chord: A, tip: "Trois doigts dans la même case : serre-les et incline-les un peu." },
          { kind: 'chord', chord: E, tip: "La même forme que la mineur, une corde plus haut." },
          { kind: 'change', from: A, to: D, goal: 25, tip: "Les doigts restent près du manche. Plus ils s'envolent, plus c'est long." },
          { kind: 'change', from: A, to: E, goal: 25, tip: "L'index recule d'une case et change de corde." },
          { kind: 'band', title: 'Rock\'n\'roll', tip: "Quatre mesures, trois accords, et la rythmique de la leçon précédente.", bars: [A, D, E, A], pattern: 'pop', bpm: 100 },
        ],
      },
      {
        id: 'g-blues',
        title: 'Le blues en douze mesures',
        goal: 'Suivre la grille dont vient tout le rock.',
        steps: [
          { kind: 'chord', chord: A7, tip: "Un la majeur auquel tu enlèves le doigt du milieu." },
          { kind: 'chord', chord: D7, tip: "Le triangle de ré, retourné." },
          { kind: 'chord', chord: E7, tip: "Un mi majeur auquel tu enlèves un doigt." },
          { kind: 'band', title: 'Le shuffle', tip: "Le deuxième coup de chaque temps arrive en retard : long, court, long, court. Écoute le charley.", bars: blues(A7, D7, E7), pattern: 'shuffle', bpm: 80 },
        ],
      },
      {
        id: 'g-powermove',
        title: 'Des power chords partout',
        goal: 'Déplacer une seule forme pour jouer n\'importe quel accord.',
        steps: [
          { kind: 'chord', chord: F5, tip: "L'index donne le nom de l'accord. C'est lui que tu déplaces." },
          { kind: 'chord', chord: G5, tip: "La même forme, deux cases plus loin. Glisse sans décoller les doigts." },
          { kind: 'chord', chord: C5, tip: "La même forme, avec l'index sur la corde de la." },
          { kind: 'change', from: F5, to: G5, goal: 40, tip: "Garde la main figée et ne bouge que l'avant-bras." },
          { kind: 'band', title: 'Punk', tip: "Coups vers le bas, son saturé. Monte le tempo quand c'est propre.", bars: [C5, G5, A5, F5], pattern: 'rock8', bpm: 110, tone: 'crunch' },
        ],
      },
      {
        id: 'g-solo',
        title: 'Ton premier solo',
        goal: 'Improviser sur un blues en la avec cinq notes.',
        steps: [
          { kind: 'scale', title: 'La pentatonique mineure de la', root: 9, mode: 'minpenta', position: 2, bpm: 60, tip: "Un doigt par case, index en case 5. Joue avec l'application, puis seul." },
          { kind: 'band', title: 'À toi le solo', tip: "Toutes ces notes marchent sur toute la grille. Termine tes phrases sur une note rouge, et laisse des silences.", bars: blues(A7, D7, E7), pattern: 'shuffle', bpm: 80, solo: { root: 9, mode: 'minpenta', position: 2 } },
        ],
      },
      {
        id: 'g-f',
        title: 'Fa et le barré',
        goal: 'Passer le cap du premier accord barré.',
        steps: [
          { kind: 'chord', chord: F, tip: "Roule un peu l'index sur sa tranche et tire avec le bras, pas avec le pouce. Ça demande quelques semaines, c'est normal." },
          { kind: 'change', from: C, to: F, goal: 15, tip: "Pose l'index en dernier au début, puis en premier quand la forme est sûre." },
          { kind: 'band', title: 'La mineur, fa, do, sol', tip: "Si le barré fatigue, joue fa une fois sur deux.", bars: [Am, F, C, G], pattern: 'pop', bpm: 80 },
        ],
      },
    ],
  },
]

const UKULELE_COURSE: Level[] = [
  {
    title: 'Premiers sons',
    lessons: [
      {
        id: 'u-c',
        title: 'Ton premier accord',
        goal: 'Jouer do majeur avec un batteur et un bassiste.',
        steps: [
          { kind: 'tune' },
          { kind: 'chord', chord: C, tip: "Un seul doigt, l'annulaire, juste derrière la barrette. Toutes les cordes sonnent." },
          { kind: 'band', title: 'Quatre coups par mesure', tip: "Gratte vers le bas avec l'ongle de l'index, sur chaque temps, en comptant 1, 2, 3, 4.", bars: [C], pattern: 'quarters', bpm: 70 },
        ],
      },
      {
        id: 'u-am',
        title: 'Deux accords qui s\'enchaînent',
        goal: 'Passer de do à la mineur sans t\'arrêter.',
        steps: [
          { kind: 'chord', chord: Am, tip: "Encore un seul doigt, sur la corde la plus proche de toi." },
          { kind: 'change', from: C, to: Am, goal: 20, tip: "Pose le majeur pendant que l'annulaire se lève." },
          { kind: 'band', title: 'Deux mesures chacun', tip: "Si tu rates un changement, laisse passer et reprends au premier temps.", bars: [C, C, Am, Am], pattern: 'quarters', bpm: 75 },
        ],
      },
      {
        id: 'u-f',
        title: 'Fa majeur',
        goal: 'Enchaîner trois accords.',
        steps: [
          { kind: 'chord', chord: F, tip: "C'est la mineur avec l'index en plus." },
          { kind: 'change', from: Am, to: F, goal: 30, tip: "Le majeur ne bouge pas, seul l'index se pose." },
          { kind: 'change', from: C, to: F, goal: 20, tip: "Regarde la forme d'arrivée avant de bouger." },
          { kind: 'band', title: 'Trois accords', tip: "Une mesure par accord, et do revient à la fin.", bars: [C, Am, F, C], pattern: 'quarters', bpm: 75 },
        ],
      },
    ],
  },
  {
    title: 'Accompagner une chanson',
    lessons: [
      {
        id: 'u-g',
        title: 'Sol majeur',
        goal: 'Jouer la suite de quatre accords de milliers de chansons.',
        steps: [
          { kind: 'chord', chord: G, tip: "Un triangle, comme un ré à la guitare. La corde du haut sonne à vide." },
          { kind: 'change', from: C, to: G, goal: 20, tip: "Garde les trois doigts groupés en triangle quand tu les lèves." },
          { kind: 'band', title: 'Do, sol, la mineur, fa', tip: "Quatre accords en boucle : tu sais maintenant accompagner beaucoup de chansons.", bars: [C, G, Am, F], pattern: 'quarters', bpm: 75 },
        ],
      },
      {
        id: 'u-strum',
        title: 'La rythmique qui va partout',
        goal: 'Gratter vers le bas et vers le haut sans perdre le tempo.',
        steps: [
          { kind: 'band', title: 'Aller et retour', tip: "La main descend sur le temps et remonte sur le « et ». Elle ne s'arrête jamais.", bars: [C], pattern: 'downup', bpm: 70 },
          { kind: 'band', title: 'Bas, bas haut, haut bas haut', tip: "Même mouvement continu, mais la main passe à côté des cordes sur les points.", bars: [C], pattern: 'pop', bpm: 75 },
          { kind: 'band', title: 'Avec les quatre accords', tip: "Ne regarde que la main gauche : la droite doit tourner toute seule.", bars: [C, G, Am, F], pattern: 'pop', bpm: 85 },
        ],
      },
      {
        id: 'u-em',
        title: 'Mi mineur et ré',
        goal: 'Jouer dans une deuxième tonalité.',
        steps: [
          { kind: 'chord', chord: Em, tip: "Un escalier : un doigt par case, un doigt par corde." },
          { kind: 'chord', chord: D, tip: "Trois doigts dans la même case. Serre-les bien." },
          { kind: 'change', from: G, to: Em, goal: 20, tip: "Le triangle s'ouvre en escalier." },
          { kind: 'band', title: 'Sol, ré, mi mineur, do', tip: "La même suite qu'avant, dans une autre tonalité.", bars: [G, D, Em, C], pattern: 'pop', bpm: 80 },
        ],
      },
    ],
  },
  {
    title: 'Blues et reggae',
    lessons: [
      {
        id: 'u-blues',
        title: 'Le blues en douze mesures',
        goal: 'Suivre la grille dont vient tout le rock.',
        steps: [
          { kind: 'chord', chord: C7, tip: "Un seul doigt, première case." },
          { kind: 'chord', chord: F7, tip: "Le fa habituel, avec un doigt de plus." },
          { kind: 'chord', chord: G7, tip: "Le triangle de sol, retourné." },
          { kind: 'band', title: 'Le shuffle', tip: "Le deuxième coup de chaque temps arrive en retard : long, court, long, court. Écoute le charley.", bars: blues(C7, F7, G7), pattern: 'shuffle', bpm: 85 },
        ],
      },
      {
        id: 'u-reggae',
        title: 'Le contretemps',
        goal: 'Jouer entre les temps, comme dans le reggae.',
        steps: [
          { kind: 'band', title: 'Sur le « et »', tip: "Ne joue que les coups vers le haut, entre les temps. Étouffe les cordes juste après.", bars: [Am], pattern: 'reggae', bpm: 70 },
          { kind: 'band', title: 'Avec trois accords', tip: "La grosse caisse tombe sur le 3, pas sur le 1. C'est elle qu'il faut écouter.", bars: [C, C, F, G], pattern: 'reggae', bpm: 75 },
        ],
      },
      {
        id: 'u-solo',
        title: 'Ton premier solo',
        goal: 'Improviser avec les cinq notes de la pentatonique de do.',
        steps: [
          { kind: 'scale', title: 'La pentatonique majeure de do', root: 0, mode: 'majpenta', position: 0, bpm: 60, tip: "Beaucoup de cordes à vide : parfait pour commencer. Joue avec l'application, puis seul." },
          { kind: 'band', title: 'À toi le solo', tip: "Toutes ces notes marchent sur toute la grille. Termine tes phrases sur une note verte.", bars: [C, G, Am, F], pattern: 'pop', bpm: 80, solo: { root: 0, mode: 'majpenta', position: 0 } },
        ],
      },
    ],
  },
]

const COURSES: Record<Instrument['id'], Level[]> = { guitar: GUITAR_COURSE, ukulele: UKULELE_COURSE }

export const courseFor = (id: Instrument['id']): Level[] => COURSES[id]
export const lessonsFor = (id: Instrument['id']): Lesson[] => COURSES[id].flatMap((l) => l.lessons)
export const pairKey = (a: LessonChord, b: LessonChord) => [a, b].map((c) => c.join('-')).join('_')
