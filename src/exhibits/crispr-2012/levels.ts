/**
 * The science of the CRISPR game, kept apart from the DOM so it can be tested.
 *
 * Cas9 carries a guide RNA. It cuts DNA only where the guide's sequence is
 * written (U in RNA stands for T in DNA) AND is followed by the short « PAM »
 * signal NGG. It cuts three letters before the PAM. Real guides are 20 letters
 * long; here they have 6, so the game fits on a screen.
 */
export interface Level {
  /** One strand of the DNA, read left to right. */
  dna: string;
  /** The guide RNA carried by Cas9. */
  guide: string;
  hint: string;
}

export const LEVELS: readonly Level[] = [
  {
    dna: 'ATTCGCATGCTTGGACTTAG',
    guide: 'CAUGCU',
    hint: 'Faites glisser Cas9 le long de l’ADN jusqu’à ce que les six lettres de son guide trouvent leur place.',
  },
  {
    dna: 'TCGGATCCTAACGTGGATCCAGGTTC',
    guide: 'GGAUCC',
    hint: 'La séquence apparaît deux fois. Cas9 ne coupe que si elle est suivie du signal NGG.',
  },
  {
    dna: 'GACGAACTGGTAACGTACCGGA',
    guide: 'ACGUAC',
    hint: 'Méfiez-vous des sosies : une seule lettre de différence, et l’on couperait au mauvais endroit.',
  },
];

export const PAM_LENGTH = 3;

export const COMPLEMENT: Readonly<Record<string, string>> = { A: 'T', T: 'A', C: 'G', G: 'C' };

/** The last position Cas9 can take: the guide and the PAM must both fit on the strand. */
export const lastPosition = (level: Level) => level.dna.length - level.guide.length - PAM_LENGTH;

/** How Cas9, placed at `position`, reads the strand under it. */
export function readSite(level: Level, position: number) {
  const target = level.guide.replaceAll('U', 'T');
  const site = level.dna.slice(position, position + target.length);
  const matched = [...target].map((base, i) => site[i] === base);
  const pam = level.dna.slice(position + target.length, position + target.length + PAM_LENGTH);
  const hasPam = pam.length === PAM_LENGTH && pam.endsWith('GG');
  const matches = matched.filter(Boolean).length;
  return {
    matched,
    matches,
    total: target.length,
    pam,
    hasPam,
    cuts: matches === target.length && hasPam,
  };
}

/** Index of the first letter after the cut: three letters before the PAM. */
export const cutIndex = (level: Level, position: number) => position + level.guide.length - 3;
