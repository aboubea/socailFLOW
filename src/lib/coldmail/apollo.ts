/**
 * Import Apollo — workflow n°1 :
 *   Apollo → Export CSV → vérification email → CRM
 *
 * Colonnes CSV attendues (export Apollo standard) :
 *   Company, First Name, Last Name, Title, Email, Phone
 */

export interface ApolloRow {
  company: string;
  contactName: string;
  jobTitle: string;
  email: string;
  phone?: string;
}

export interface ImportReport {
  valid: ApolloRow[];
  rejected: { row: number; reason: string }[];
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Domaines jetables / génériques rejetés à l'import. */
const BLOCKED_DOMAINS = new Set(['example.com', 'test.com', 'mailinator.com', 'yopmail.com']);

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      cells.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells.map((c) => c.trim());
}

export function parseApolloCsv(csv: string): ImportReport {
  const lines = csv.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return { valid: [], rejected: [{ row: 0, reason: 'CSV vide' }] };

  const header = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const col = (name: string) => header.findIndex((h) => h.includes(name));
  const idx = {
    company: col('company'),
    firstName: col('first name'),
    lastName: col('last name'),
    title: col('title'),
    email: col('email'),
    phone: col('phone'),
  };
  if (idx.email === -1 || idx.company === -1) {
    return { valid: [], rejected: [{ row: 0, reason: 'Colonnes Company/Email introuvables' }] };
  }

  const valid: ApolloRow[] = [];
  const rejected: ImportReport['rejected'] = [];
  const seen = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i]);
    const email = (cells[idx.email] ?? '').toLowerCase();

    if (!EMAIL_RE.test(email)) {
      rejected.push({ row: i, reason: `Email invalide : "${email}"` });
      continue;
    }
    if (BLOCKED_DOMAINS.has(email.split('@')[1])) {
      rejected.push({ row: i, reason: `Domaine bloqué : ${email}` });
      continue;
    }
    if (seen.has(email)) {
      rejected.push({ row: i, reason: `Doublon : ${email}` });
      continue;
    }
    seen.add(email);

    valid.push({
      company: cells[idx.company] ?? '',
      contactName: [cells[idx.firstName], cells[idx.lastName]].filter(Boolean).join(' '),
      jobTitle: idx.title >= 0 ? cells[idx.title] : '',
      email,
      phone: idx.phone >= 0 ? cells[idx.phone] || undefined : undefined,
    });
  }
  return { valid, rejected };
}
