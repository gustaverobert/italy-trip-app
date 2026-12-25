#!/usr/bin/env node
/* Analyse les fichiers suivis ou non ignorés, sans jamais afficher une valeur sensible. */
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const output = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' });
const files = output.split('\0').filter(Boolean);
const patterns = [
  { label: 'clé API Google', regex: /AIza[0-9A-Za-z_-]{35}/g },
  { label: 'affectation de clé Google Maps', regex: /(?:googleMapsApiKey|GOOGLE_MAPS_API_KEY)\s*[:=]\s*["'][^"'\r\n]+["']/gi },
  { label: 'clé privée', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g }
];
const findings = [];
for (const file of files) {
  if (/(^|\/)(?:\.env(?:\..*)?|[^/]+\.(?:pem|key)|config\.local\.js)$/i.test(file) && !/(^|\/)\.env\.example$/i.test(file)) {
    findings.push({ file, label: 'fichier de secret potentiellement suivi' });
  }
  const buffer = fs.readFileSync(path.join(root, file));
  if (buffer.includes(0)) continue;
  const text = buffer.toString('utf8');
  for (const pattern of patterns) {
    pattern.regex.lastIndex = 0;
    if (pattern.regex.test(text)) findings.push({ file, label: pattern.label });
  }
}
console.log(`Analyse de sécurité : ${files.length} fichiers suivis ou non ignorés.`);
if (findings.length) {
  console.error('Secrets potentiels détectés (valeurs volontairement masquées) :');
  findings.forEach(finding => console.error(`- ${finding.file} : ${finding.label}`));
  process.exit(1);
}
console.log('Aucune clé API ou clé privée détectée.');
