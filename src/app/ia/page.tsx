'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';

const tones = ['Formel', 'Décontracté', 'Commercial'];
const platforms = ['LinkedIn', 'Instagram'];

export default function IaPage() {
  const [tone, setTone] = useState('Décontracté');
  const [platform, setPlatform] = useState('LinkedIn');

  return (
    <>
      <PageHeader
        title="IA Rédaction"
        subtitle="Générez des posts adaptés à chaque plateforme : objectif, audience, ton."
      />
      <div className="grid grid-cols-1 gap-5 px-8 pb-10 pt-4 xl:grid-cols-2">
        <section className="card p-5">
          <label className="block pb-2 text-xs font-medium text-gray-500">Objectif</label>
          <textarea
            rows={3}
            placeholder="Ex. : Annoncer le lancement de notre nouvelle offre d'audit gratuit…"
            className="w-full resize-none rounded-card border border-gray-200 px-3.5 py-3 text-sm outline-none transition focus:border-primary-300 focus:ring-2 focus:ring-primary-100"
          />

          <label className="block pb-2 pt-4 text-xs font-medium text-gray-500">Audience</label>
          <input
            placeholder="Ex. : dirigeants de PME, secteur services B2B"
            className="w-full rounded-card border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-primary-300 focus:ring-2 focus:ring-primary-100"
          />

          <label className="block pb-2 pt-4 text-xs font-medium text-gray-500">Ton</label>
          <div className="flex gap-2">
            {tones.map((t) => (
              <button
                key={t}
                onClick={() => setTone(t)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                  tone === t
                    ? 'border-primary bg-primary-50 text-primary'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <label className="block pb-2 pt-4 text-xs font-medium text-gray-500">Plateforme</label>
          <div className="flex gap-2">
            {platforms.map((p) => (
              <button
                key={p}
                onClick={() => setPlatform(p)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                  platform === p
                    ? 'border-primary bg-primary-50 text-primary'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button className="btn-primary mt-6 w-full justify-center">
            <Sparkles size={15} />
            Générer le post
          </button>
        </section>

        <section className="card p-5">
          <h2 className="text-h3 pb-3">Sortie structurée (JSON)</h2>
          <pre className="overflow-x-auto rounded-card bg-ink p-4 font-mono text-xs leading-relaxed text-emerald-300">
{`{
  "platform": "linkedin",
  "hook": "L'automatisation n'est plus une option…",
  "body": "Elle permet aux entreprises de gagner du temps…",
  "cta": "Et vous, quelles tâches avez-vous automatisées ? 👇",
  "hashtags": ["#automatisation", "#productivite", "#ia"],
  "tone": "${tone.toLowerCase()}",
  "estimated_engagement": "high"
}`}
          </pre>
          <p className="pt-3 text-xs text-gray-400">
            Le moteur de prompt produit un JSON structuré directement injectable dans l&apos;éditeur
            de publication (table <code className="font-mono">ai_generations</code>).
          </p>
        </section>
      </div>
    </>
  );
}
