// FAQ shown on city + category pages (e.g. "Motorcycle & Scooter Rentals in Tamraght") and marked
// up as FAQPage for Google. These pages had ~250-400 words, no sub-heading and no FAQ. Answers use
// the page's real data and how RENTS.ma actually works (pay at pickup, free cancellation until 24h
// before, each listing states delivery and documents); nothing is promised that a listing may not do.

const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('fr-FR');

// Airport transfers are priced per trip and need no licence or delivery: the rental FAQ said
// "from 200 MAD per day", weekly rates, delivery and a driving licence.
function transferFaq({ lang, place, minPrice }) {
  const priceKnown = Number(minPrice) > 0;
  if (lang === 'fr') {
    return [
      {
        q: `Combien coûte un transfert aéroport ${place} ?`,
        a: priceKnown
          ? `Sur RENTS.ma, les transferts commencent à ${fmt(minPrice)} MAD le trajet ${place}. Chaque annonce indique le prix du trajet et ce qui est compris.`
          : 'Chaque annonce indique le prix du trajet et ce qui est compris.',
      },
      {
        q: 'Comment réserver et payer ?',
        a: 'Choisissez la date sur l’annonce et envoyez votre réservation : rien à payer en ligne. Vous payez le prestataire le jour du trajet, en espèces ou comme convenu avec lui.',
      },
      {
        q: 'Puis-je annuler ma réservation ?',
        a: 'Oui, gratuitement jusqu’à 24 heures avant le trajet, depuis votre compte. Après, contactez directement le prestataire.',
      },
      {
        q: 'Comment donner l’heure de mon vol ?',
        a: 'Après la réservation, envoyez votre numéro de vol et votre heure d’arrivée ou de départ au prestataire sur WhatsApp : son contact est sur l’annonce et sur la page de confirmation.',
      },
      {
        q: 'Puis-je emporter ma planche de surf ?',
        a: 'Beaucoup de transferts acceptent les planches et les bagages volumineux. C’est précisé sur chaque annonce ; en cas de doute, demandez au prestataire avant de réserver.',
      },
    ];
  }
  return [
    {
      q: `How much does an airport transfer cost in ${place}?`,
      a: priceKnown
        ? `On RENTS.ma, transfers start at ${fmt(minPrice)} MAD per trip in ${place}. Each listing shows the price of the trip and what is included.`
        : 'Each listing shows the price of the trip and what is included.',
    },
    {
      q: 'How do I book and pay?',
      a: 'Choose the date on the listing and send your booking: nothing is paid online. You pay the provider on the day of the trip, in cash or as agreed with them.',
    },
    {
      q: 'Can I cancel my booking?',
      a: 'Yes, free of charge until 24 hours before the trip, from your account. After that, contact the provider directly.',
    },
    {
      q: 'How do I give my flight time?',
      a: 'After booking, send your flight number and arrival or departure time to the provider on WhatsApp: their contact is on the listing and on the confirmation page.',
    },
    {
      q: 'Can I bring my surfboard?',
      a: 'Many transfers take surfboards and bulky luggage. Each listing says so; if in doubt, ask the provider before booking.',
    },
  ];
}

export function categoryFaq({ lang, label, place, total, minPrice, kind }) {
  if (!total) return [];
  if (kind === 'transfer') return transferFaq({ lang, place, minPrice });
  const priceKnown = Number(minPrice) > 0;

  if (lang === 'fr') {
    return [
      {
        // label null = city page (all kinds of rentals)
        q: label ? `Combien coûte la location de ${label} ${place} ?` : `Combien coûte une location ${place} ?`,
        a: priceKnown
          ? `Sur RENTS.ma, les prix commencent à ${fmt(minPrice)} MAD par jour ${place}. Chaque annonce affiche son prix ; les loueurs proposent souvent des tarifs à la semaine ou au mois.`
          : `Chaque annonce affiche son prix par jour ; les loueurs proposent souvent des tarifs à la semaine ou au mois.`,
      },
      {
        q: 'Comment réserver et payer ?',
        a: 'Choisissez vos dates sur l’annonce et envoyez votre réservation : vous ne payez rien en ligne. Vous payez le loueur à la prise en charge ou à la livraison, en espèces ou comme convenu avec lui.',
      },
      {
        q: 'Puis-je annuler ma réservation ?',
        a: 'Oui, gratuitement jusqu’à 24 heures avant la prise en charge, depuis votre compte. Après, contactez directement le loueur.',
      },
      {
        q: 'La livraison à mon hébergement est-elle possible ?',
        a: 'Beaucoup de loueurs livrent à votre hôtel, riad ou location. Les conditions de livraison sont indiquées sur chaque annonce, et vous pouvez écrire au loueur sur WhatsApp avant de réserver.',
      },
      {
        q: 'Quels documents faut-il ?',
        a: 'En général une pièce d’identité ou un passeport, et un permis de conduire pour les véhicules. Les conditions exactes (âge, permis, caution) sont précisées sur chaque annonce.',
      },
    ];
  }

  return [
    {
      q: label ? `How much does ${label.toLowerCase()} rental cost in ${place}?` : `How much do rentals cost in ${place}?`,
      a: priceKnown
        ? `On RENTS.ma, prices start at ${fmt(minPrice)} MAD per day in ${place}. Each listing shows its price, and providers often offer weekly or monthly rates.`
        : 'Each listing shows its daily price, and providers often offer weekly or monthly rates.',
    },
    {
      q: 'How do I book and pay?',
      a: 'Choose your dates on the listing and send your booking: nothing is paid online. You pay the provider at pickup or delivery, in cash or as agreed with them.',
    },
    {
      q: 'Can I cancel my booking?',
      a: 'Yes, free of charge until 24 hours before pickup, from your account. After that, contact the provider directly.',
    },
    {
      q: 'Can the rental be delivered to my accommodation?',
      a: 'Many providers deliver to your hotel, riad or rental. Delivery terms are shown on each listing, and you can message the provider on WhatsApp before booking.',
    },
    {
      q: 'What documents do I need?',
      a: 'Usually an ID card or passport, and a driving licence for vehicles. The exact requirements (age, licence, deposit) are given on each listing.',
    },
  ];
}

export function faqSchema(items, pageUrl, lang) {
  return {
    '@type': 'FAQPage',
    '@id': `${pageUrl}/#faq`,
    inLanguage: lang === 'fr' ? 'fr-FR' : 'en-US',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

// Tours and activities: experiences rather than vehicles (pickup instead of licence, etc.)
export function experienceFaq({ lang, kind, place, total, minPrice }) {
  if (!total) return [];
  const priceKnown = Number(minPrice) > 0;
  const isTour = kind === 'tours';

  if (lang === 'fr') {
    const what = isTour ? 'une excursion' : 'une activité';
    return [
      {
        q: `Combien coûte ${what} ${place} ?`,
        a: priceKnown
          ? `Sur RENTS.ma, les prix commencent à ${fmt(minPrice)} MAD ${place}. Chaque annonce indique ce qui est compris (guide, matériel, repas, transport).`
          : 'Chaque annonce indique son prix et ce qui est compris (guide, matériel, repas, transport).',
      },
      {
        q: 'Comment réserver et payer ?',
        a: 'Choisissez la date sur l’annonce et envoyez votre réservation : vous ne payez rien en ligne. Vous payez le prestataire sur place, en espèces ou comme convenu avec lui.',
      },
      {
        q: 'Puis-je annuler ma réservation ?',
        a: 'Oui, gratuitement jusqu’à 24 heures avant le début, depuis votre compte. Après, contactez directement le prestataire.',
      },
      {
        q: isTour ? 'La prise en charge à mon hébergement est-elle incluse ?' : 'Faut-il de l’expérience ?',
        a: isTour
          ? 'Beaucoup d’excursions incluent la prise en charge à votre hôtel ou riad. C’est précisé sur chaque annonce ; vous pouvez aussi demander au prestataire sur WhatsApp avant de réserver.'
          : 'La plupart des activités sont ouvertes aux débutants, avec un encadrement sur place. Le niveau demandé et l’âge minimum sont indiqués sur chaque annonce.',
      },
    ];
  }

  const what = isTour ? 'a tour' : 'an activity';
  return [
    {
      q: `How much does ${what} cost in ${place}?`,
      a: priceKnown
        ? `On RENTS.ma, prices start at ${fmt(minPrice)} MAD in ${place}. Each listing says what is included (guide, gear, meals, transport).`
        : 'Each listing shows its price and what is included (guide, gear, meals, transport).',
    },
    {
      q: 'How do I book and pay?',
      a: 'Choose the date on the listing and send your booking: nothing is paid online. You pay the provider on the day, in cash or as agreed with them.',
    },
    {
      q: 'Can I cancel my booking?',
      a: 'Yes, free of charge until 24 hours before the start, from your account. After that, contact the provider directly.',
    },
    {
      q: isTour ? 'Is pickup from my accommodation included?' : 'Do I need experience?',
      a: isTour
        ? 'Many tours include pickup from your hotel or riad. Each listing says so, and you can ask the provider on WhatsApp before booking.'
        : 'Most activities welcome beginners, with guidance on site. The level required and the minimum age are given on each listing.',
    },
  ];
}
