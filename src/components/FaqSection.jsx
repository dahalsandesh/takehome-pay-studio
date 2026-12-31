import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqSection({ title = 'Frequently Asked Questions', items = [], schemaId = 'faq-jsonld' }) {
  const [openIdx, setOpenIdx] = useState(0);

  useEffect(() => {
    if (!items.length) return;
    let el = document.getElementById(schemaId);
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = schemaId;
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
    return () => {
      const node = document.getElementById(schemaId);
      if (node) node.remove();
    };
  }, [items, schemaId]);

  if (!items.length) return null;

  return (
    <section className="rounded-2xl border border-[#111827]/10 bg-white p-5 sm:p-6">
      <h2 className="font-display text-3xl text-[#111827]">{title}</h2>
      <div className="mt-4 divide-y divide-[#111827]/10">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className="py-3 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#111827]"
                aria-expanded={isOpen}
              >
                <span>{item.q}</span>
                <ChevronDown size={16} className={`shrink-0 text-[#64748b] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
