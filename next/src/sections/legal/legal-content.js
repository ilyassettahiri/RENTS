// Legal pages content, English and French (approved texts, November 2026).
// Each section: { id, title, icon, blocks }, block = { p: 'text' } or { ul: [[label, text], ...] }.
// The privacy policy describes what the site really does (checked in the code). Updated December 2026:
// partner verification documents, subscription receipts and the activity history are now covered;
// no card payments, no SMS, no location tracking, no promotional emails. 5 December 2026: "partners"
// (rental companies and activity providers alike), files on Cloudflare R2, nightly backups, and
// Google Analytics only after the visitor accepts it in the cookie banner.

const CONTACT_LINE = 'contact@rents.ma';

export const PRIVACY = {
  en: {
    updated: 'Updated December 2026',
    title: 'Privacy Policy',
    intro:
      'At Rents.ma, protecting your personal data is fundamental to how we run our rental marketplace in Morocco. This policy explains what we collect, why, who we share it with and your rights.',
    tocLabel: 'TABLE OF CONTENTS',
    sections: [
      {
        id: 'controller',
        title: '1. Who We Are',
        icon: 'solar:buildings-bold-duotone',
        blocks: [
          {
            p: `The data controller is RENTS SARL AU, Tamraght, Agadir 80023, Morocco (${CONTACT_LINE}, +212 673-044836).`,
          },
          {
            p: 'Rents.ma lists rentals and activities offered by independent local companies, called "partners" in this policy.',
          },
        ],
      },
      {
        id: 'collection',
        title: '2. Information We Collect',
        icon: 'solar:user-id-bold-duotone',
        blocks: [
          {
            ul: [
              [
                'Account details',
                'First and last name, email address, phone number and password (stored encrypted). If you add them in your account: nationality, age or date of birth, gender, address, city and profile photo.',
              ],
              [
                'Booking details',
                'The listing, dates, number of persons, your accommodation or pickup/delivery place, nationality and age, and any discount code used.',
              ],
              [
                'Your content',
                "Reviews you publish (shown with your name) and messages you exchange with partners through the site's messaging.",
              ],
              [
                'Technical data',
                'IP address, browser and device information, and pages visited, collected by our hosting and security services and, if you accept it, by Google Analytics (see section 5). We also keep a history of important actions on accounts (sign-ins, including failed attempts, with the IP address; changes to listings, bookings and stores), to protect accounts and investigate abuse.',
              ],
              [
                'Partners (store owners)',
                "When you open a store: its name, description, address, phone and photos, which are shown on your public store page. To verify your company: its legal name and legal form, commercial register, ICE and taxe professionnelle numbers, the manager's name and CIN or passport number, and the documents you upload (commercial register extract, ICE and taxe professionnelle certificates, the manager's ID card or passport, and optionally a car rental authorization or insurance certificate). For your subscription: the payments you declare and the transfer receipts you upload. None of these numbers or documents is ever shown publicly.",
              ],
            ],
          },
          {
            p: 'Travellers are not asked for identity documents (ID card or passport) on the site. A partner may ask to see them at pickup or at the start of an activity; that happens directly between you and them.',
          },
        ],
      },
      {
        id: 'usage',
        title: '3. How We Use Your Data',
        icon: 'solar:tuning-square-2-bold-duotone',
        blocks: [
          {
            ul: [
              ['Account', 'To create and manage your account and sign you in.'],
              ['Bookings', 'To record your bookings and send them to the partner concerned.'],
              [
                'Emails',
                'To send emails about your account and bookings: welcome, booking confirmation, pickup reminder, cancellation, password reset, and a request to review your rental after it ends.',
              ],
              ['Messages and reviews', 'To let you message partners and publish reviews.'],
              ['Security', 'To keep the site secure and prevent fraud and abuse, including through the history of account actions described in section 2.'],
              [
                'Partner verification',
                'To check that partners are registered companies, using the details and documents they provide. Only verified companies are published, with a "Verified company" badge.',
              ],
              ['Statistics', 'To understand how the site is used and improve it (Cloudflare Web Analytics, which uses no cookies, and Google Analytics if you accept it).'],
              ['Legal', 'To comply with Moroccan law and respond to lawful requests from the authorities.'],
            ],
          },
          {
            p: 'We do not send promotional emails. Travellers pay nothing on Rents.ma: rentals and activities are paid directly to the partner. Partners pay their Rents.ma subscription by bank transfer or in cash; we keep a record of these payments and the receipts they send, but we do not process card payments.',
          },
        ],
      },
      {
        id: 'sharing',
        title: '4. Data Sharing & Third Parties',
        icon: 'solar:share-circle-bold-duotone',
        blocks: [
          { p: 'We never sell your personal data. We share it only as follows:' },
          {
            ul: [
              [
                'With the partner you book',
                'Your name, phone number, email, nationality, age, accommodation or pickup place, dates and number of persons, so they can prepare your rental or activity. Partners are independent companies and handle this data under their own responsibility.',
              ],
              [
                'Service providers working for us',
                "Our website and database hosting; Cloudflare (security and delivery of the site, visit statistics without cookies, and file storage on Cloudflare R2: photos, plus partners' documents and receipts and the backup copies of our database, which are kept private); our email sending service; Pusher (real-time delivery of messages); Google Maps (maps on listing and contact pages); Iconify (some of the site's icons); and, if you accept it, Google Analytics (visit statistics). They only process the data needed for their service.",
              ],
              ['Public reviews', 'Reviews you publish are visible on the site with your name.'],
              [
                'Public store pages',
                "A store's name, description, address, phone and photos are visible to everyone, with a \"Verified company\" badge once its documents are approved. Its identity and registration numbers, verification documents and payment receipts are only accessible to the store owner and the Rents.ma team.",
              ],
              ['Legal requirements', 'When required by Moroccan judicial authorities or law enforcement.'],
            ],
          },
          {
            p: "If you contact a partner by WhatsApp or phone from a listing, that conversation takes place outside Rents.ma, under WhatsApp's or your phone operator's terms.",
          },
        ],
      },
      {
        id: 'cookies',
        title: '5. Cookies',
        icon: 'solar:cookie-bold-duotone',
        blocks: [
          {
            p: 'We only use the cookies the site needs to work, plus Google Analytics cookies if you accept them. On your first visit a banner asks for your choice: Google Analytics only starts if you click "Accept", and "Decline" is just as easy. Your choice is kept on your device for 6 months; you can change it at any time with the "Cookies" link at the bottom of every page. We do not use advertising cookies.',
          },
          {
            ul: [
              ['Sign-in cookie (authToken)', 'Keeps you signed in for up to 30 days, or until you sign out. Necessary for your account to work.'],
              [
                'Google Analytics cookies (_ga and _ga_…, up to 2 years)',
                'Set only if you accept them, they count visits and show which pages are used, in aggregate. If you decline later, they are deleted.',
              ],
              [
                'Preferences on your device',
                'Your browser also stores a few preferences (for example the dates you chose, a closed language suggestion or your answer to the cookie banner). They are not sent to us.',
              ],
            ],
          },
          {
            p: 'We also count visits with Cloudflare Web Analytics, which sets no cookies and does not identify you.',
          },
        ],
      },
      {
        id: 'security',
        title: '6. Security, Retention & CNDP',
        icon: 'solar:shield-keyhole-bold-duotone',
        blocks: [
          {
            p: 'Rents.ma complies with Moroccan Law No. 09-08 on the protection of individuals with regard to the processing of personal data, under the supervision of the CNDP (Commission Nationale de contrôle de la protection des Données à caractère Personnel).',
          },
          {
            p: 'All connections to the site are encrypted (HTTPS), passwords are stored encrypted, and access to personal data is limited to what each person or service needs.',
          },
          {
            p: "We keep your account data while your account is open, and booking records for as long as needed for the booking and for our legal and accounting obligations. Partners' verification documents are kept for as long as the partnership lasts, then for the time required by law; subscription payments and receipts for our accounting obligations. The history of account actions is deleted after 12 months. You can ask us to delete your account at any time (see section 7).",
          },
          {
            p: "Our database and files (photos, partners' documents and receipts) are backed up every night to a private space. Database copies are kept for 30 days, and copies of deleted files are removed after 30 days, so data you delete also disappears from the backups within 30 days.",
          },
        ],
      },
      {
        id: 'rights',
        title: '7. Your Rights',
        icon: 'solar:user-check-bold-duotone',
        blocks: [
          { p: 'Under Law 09-08 you have the following rights:' },
          {
            ul: [
              ['Right of access', 'Obtain the personal data we hold about you.'],
              [
                'Right to rectification',
                'Correct inaccurate or incomplete data (most details can be changed directly in your account).',
              ],
              ['Right to object', 'Object, on legitimate grounds, to the processing of your data.'],
              [
                'Deletion',
                'Ask for your account and data to be deleted, subject to bookings in progress and legal retention obligations.',
              ],
            ],
          },
          {
            p: `To exercise these rights, email ${CONTACT_LINE} from the address linked to your account. You can also contact the CNDP (www.cndp.ma).`,
          },
        ],
      },
    ],
  },
  fr: {
    updated: 'Mise à jour : décembre 2026',
    title: 'Politique de confidentialité',
    intro:
      'Chez Rents.ma, la protection de vos données personnelles est au cœur du fonctionnement de notre plateforme de location au Maroc. Cette politique explique quelles données nous collectons, pourquoi, avec qui nous les partageons et quels sont vos droits.',
    tocLabel: 'SOMMAIRE',
    sections: [
      {
        id: 'controller',
        title: '1. Qui sommes-nous',
        icon: 'solar:buildings-bold-duotone',
        blocks: [
          {
            p: `Le responsable du traitement est RENTS SARL AU, Tamraght, Agadir 80023, Maroc (${CONTACT_LINE}, +212 673-044836).`,
          },
          {
            p: 'Rents.ma présente des locations et des activités proposées par des sociétés locales indépendantes, appelées « partenaires » dans cette politique.',
          },
        ],
      },
      {
        id: 'collection',
        title: '2. Données que nous collectons',
        icon: 'solar:user-id-bold-duotone',
        blocks: [
          {
            ul: [
              [
                'Données de compte',
                'Nom et prénom, adresse e-mail, numéro de téléphone et mot de passe (stocké chiffré). Si vous les ajoutez à votre compte : nationalité, âge ou date de naissance, genre, adresse, ville et photo de profil.',
              ],
              [
                'Données de réservation',
                "L'annonce, les dates, le nombre de personnes, votre hébergement ou le lieu de prise en charge ou de livraison, votre nationalité et votre âge, et le code promo éventuel.",
              ],
              [
                'Vos contenus',
                'Les avis que vous publiez (affichés avec votre nom) et les messages échangés avec les partenaires via la messagerie du site.',
              ],
              [
                'Données techniques',
                "Adresse IP, informations sur le navigateur et l'appareil, et pages consultées, collectées par nos services d'hébergement et de sécurité et, si vous l'acceptez, par Google Analytics (voir la section 5). Nous conservons aussi un historique des actions importantes sur les comptes (connexions, y compris les tentatives échouées, avec l'adresse IP ; modifications des annonces, réservations et boutiques), pour protéger les comptes et enquêter sur les abus.",
              ],
              [
                'Partenaires (propriétaires de boutique)',
                "Lors de l'ouverture d'une boutique : son nom, sa description, son adresse, son téléphone et ses photos, affichés sur votre page boutique publique. Pour vérifier votre société : sa raison sociale et sa forme juridique, ses numéros de registre de commerce, d'ICE et de taxe professionnelle, le nom et le numéro de CIN ou de passeport du gérant, et les documents que vous envoyez (extrait du registre de commerce, attestations ICE et de taxe professionnelle, CIN ou passeport du gérant, et éventuellement l'autorisation de location de voitures ou l'attestation d'assurance). Pour votre abonnement : les paiements que vous déclarez et les justificatifs de virement que vous envoyez. Aucun de ces numéros ni documents n'est jamais affiché publiquement.",
              ],
            ],
          },
          {
            p: "Aucune pièce d'identité (carte d'identité ou passeport) n'est demandée aux voyageurs sur le site. Un partenaire peut vous demander de la présenter lors de la prise en charge ou au début d'une activité ; cela se fait directement entre vous et lui.",
          },
        ],
      },
      {
        id: 'usage',
        title: '3. Utilisation de vos données',
        icon: 'solar:tuning-square-2-bold-duotone',
        blocks: [
          {
            ul: [
              ['Compte', 'Créer et gérer votre compte et vous connecter.'],
              ['Réservations', 'Enregistrer vos réservations et les transmettre au partenaire concerné.'],
              [
                'E-mails',
                "Vous envoyer des e-mails liés à votre compte et à vos réservations : bienvenue, confirmation de réservation, rappel de prise en charge, annulation, réinitialisation du mot de passe, et une demande d'avis après la location.",
              ],
              ['Messages et avis', 'Vous permettre d’écrire aux partenaires et de publier des avis.'],
              ['Sécurité', "Assurer la sécurité du site et prévenir la fraude et les abus, notamment grâce à l'historique des actions sur les comptes décrit à la section 2."],
              [
                'Vérification des partenaires',
                "Vérifier que les partenaires sont des sociétés enregistrées, à l'aide des informations et documents qu'ils fournissent. Seules les sociétés vérifiées sont publiées, avec le badge « Société vérifiée ».",
              ],
              ['Statistiques', "Comprendre l'utilisation du site et l'améliorer (Cloudflare Web Analytics, sans cookies, et Google Analytics si vous l'acceptez)."],
              ['Obligations légales', 'Respecter la loi marocaine et répondre aux demandes légales des autorités.'],
            ],
          },
          {
            p: "Nous n'envoyons pas d'e-mails promotionnels. Les voyageurs ne paient rien sur Rents.ma : les locations et les activités sont payées directement au partenaire. Les partenaires paient leur abonnement Rents.ma par virement ou en espèces ; nous conservons la trace de ces paiements et les justificatifs envoyés, mais nous ne traitons aucun paiement par carte.",
          },
        ],
      },
      {
        id: 'sharing',
        title: '4. Partage des données et tiers',
        icon: 'solar:share-circle-bold-duotone',
        blocks: [
          { p: 'Nous ne vendons jamais vos données personnelles. Nous les partageons uniquement dans les cas suivants :' },
          {
            ul: [
              [
                'Avec le partenaire que vous réservez',
                "Vos nom, numéro de téléphone, e-mail, nationalité, âge, hébergement ou lieu de prise en charge, dates et nombre de personnes, afin qu'il prépare votre location ou votre activité. Les partenaires sont des sociétés indépendantes et traitent ces données sous leur propre responsabilité.",
              ],
              [
                'Prestataires travaillant pour nous',
                "L'hébergement du site et de la base de données ; Cloudflare (sécurité et diffusion du site, statistiques de visite sans cookies, et stockage de fichiers sur Cloudflare R2 : photos, ainsi que documents et justificatifs des partenaires et copies de sauvegarde de notre base de données, conservés de manière privée) ; notre service d'envoi d'e-mails ; Pusher (acheminement des messages en temps réel) ; Google Maps (cartes des pages d'annonces et de contact) ; Iconify (certaines icônes du site) ; et, si vous l'acceptez, Google Analytics (statistiques de visite). Ils ne traitent que les données nécessaires à leur service.",
              ],
              ['Avis publics', 'Les avis que vous publiez sont visibles sur le site avec votre nom.'],
              [
                'Pages boutique publiques',
                "Le nom, la description, l'adresse, le téléphone et les photos d'une boutique sont visibles par tous, avec le badge « Société vérifiée » une fois ses documents approuvés. Ses numéros d'identité et d'enregistrement, ses documents de vérification et ses justificatifs de paiement ne sont accessibles qu'au propriétaire de la boutique et à l'équipe Rents.ma.",
              ],
              [
                'Obligations légales',
                "Lorsque les autorités judiciaires marocaines ou les forces de l'ordre l'exigent.",
              ],
            ],
          },
          {
            p: "Si vous contactez un partenaire par WhatsApp ou par téléphone depuis une annonce, l'échange a lieu en dehors de Rents.ma, selon les conditions de WhatsApp ou de votre opérateur.",
          },
        ],
      },
      {
        id: 'cookies',
        title: '5. Cookies',
        icon: 'solar:cookie-bold-duotone',
        blocks: [
          {
            p: "Nous n'utilisons que les cookies nécessaires au fonctionnement du site, et les cookies de Google Analytics si vous les acceptez. Lors de votre première visite, un bandeau vous demande votre choix : Google Analytics ne démarre que si vous cliquez sur « Accepter », et « Refuser » est tout aussi simple. Votre choix est conservé sur votre appareil pendant 6 mois ; vous pouvez le modifier à tout moment avec le lien « Gérer les cookies » en bas de chaque page. Nous n'utilisons aucun cookie publicitaire.",
          },
          {
            ul: [
              [
                'Cookie de connexion (authToken)',
                "Vous garde connecté jusqu'à 30 jours, ou jusqu'à votre déconnexion. Nécessaire au fonctionnement de votre compte.",
              ],
              [
                "Cookies Google Analytics (_ga et _ga_…, jusqu'à 2 ans)",
                'Déposés uniquement si vous les acceptez, ils mesurent les visites et les pages consultées, de façon globale. Si vous refusez ensuite, ils sont supprimés.',
              ],
              [
                'Préférences sur votre appareil',
                'Votre navigateur conserve aussi quelques préférences (par exemple les dates choisies, une suggestion de langue fermée ou votre réponse au bandeau cookies). Elles ne nous sont pas envoyées.',
              ],
            ],
          },
          {
            p: 'Nous mesurons aussi les visites avec Cloudflare Web Analytics, qui ne dépose aucun cookie et ne vous identifie pas.',
          },
        ],
      },
      {
        id: 'security',
        title: '6. Sécurité, conservation et CNDP',
        icon: 'solar:shield-keyhole-bold-duotone',
        blocks: [
          {
            p: "Rents.ma respecte la loi marocaine n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel, sous le contrôle de la CNDP (Commission Nationale de contrôle de la protection des Données à caractère Personnel).",
          },
          {
            p: "Toutes les connexions au site sont chiffrées (HTTPS), les mots de passe sont stockés chiffrés et l'accès aux données personnelles est limité à ce dont chaque personne ou service a besoin.",
          },
          {
            p: "Nous conservons les données de votre compte tant qu'il est ouvert, et les données de réservation aussi longtemps que nécessaire pour la réservation et pour nos obligations légales et comptables. Les documents de vérification des partenaires sont conservés pendant la durée du partenariat, puis le temps exigé par la loi ; les paiements d'abonnement et leurs justificatifs, pour nos obligations comptables. L'historique des actions sur les comptes est supprimé après 12 mois. Vous pouvez demander la suppression de votre compte à tout moment (voir la section 7).",
          },
          {
            p: 'Notre base de données et nos fichiers (photos, documents et justificatifs des partenaires) sont sauvegardés chaque nuit dans un espace privé. Les copies de la base sont conservées 30 jours et les copies des fichiers supprimés sont effacées après 30 jours : les données que vous supprimez disparaissent donc aussi des sauvegardes dans un délai de 30 jours.',
          },
        ],
      },
      {
        id: 'rights',
        title: '7. Vos droits',
        icon: 'solar:user-check-bold-duotone',
        blocks: [
          { p: 'En vertu de la loi n° 09-08, vous disposez des droits suivants :' },
          {
            ul: [
              ["Droit d'accès", 'obtenir les données personnelles que nous détenons à votre sujet.'],
              [
                'Droit de rectification',
                'corriger des données inexactes ou incomplètes (la plupart sont modifiables directement dans votre compte).',
              ],
              ["Droit d'opposition", "vous opposer, pour des motifs légitimes, au traitement de vos données."],
              [
                'Suppression',
                'demander la suppression de votre compte et de vos données, sous réserve des réservations en cours et des obligations légales de conservation.',
              ],
            ],
          },
          {
            p: `Pour exercer ces droits, écrivez à ${CONTACT_LINE} depuis l'adresse liée à votre compte. Vous pouvez aussi contacter la CNDP (www.cndp.ma).`,
          },
        ],
      },
    ],
  },
};

export const TERMS = {
  en: {
    updated: 'Updated December 2026',
    title: 'Terms of Service',
    intro:
      'Please read these terms carefully before using Rents.ma. They outline your rights, legal responsibilities, and rules for renting across Morocco.',
    tocLabel: 'NAVIGATION',
    sections: [
      {
        id: 'acceptance',
        title: '1. Acceptance & Eligibility',
        icon: 'solar:clipboard-check-bold-duotone',
        blocks: [
          {
            p: 'Welcome to Rents.ma. By creating an account, browsing listings, or completing a booking, you agree to comply with and be bound by these Terms of Service.',
          },
          {
            ul: [
              [
                'Age Requirement',
                'You must be at least 18 years old (or 21+ for specific vehicle rentals as required by local insurance providers) to form binding contracts under Moroccan law.',
              ],
              [
                'Account Accuracy',
                'You agree to provide accurate, current, and complete identification details during registration and maintain updated profile information.',
              ],
            ],
          },
        ],
      },
      {
        id: 'platform-role',
        title: '2. Marketplace Platform Role',
        icon: 'solar:buildings-bold-duotone',
        blocks: [
          {
            p: 'Rents.ma operates an online marketplace connecting independent local companies that offer rentals and activities ("Partners") with people who want to rent a vehicle, gear or property, or book an activity ("Customers").',
          },
          {
            p: 'Rents.ma does not own, operate or provide the vehicles, property, equipment or activities listed, unless explicitly stated. The rental or activity contract is formed directly between the Partner and the Customer.',
          },
        ],
      },
      {
        id: 'bookings-payments',
        title: '3. Bookings, Payment & Deposits',
        icon: 'solar:card-send-bold-duotone',
        blocks: [
          {
            p: 'Prices on Rents.ma are set by each partner and shown in Moroccan Dirham (MAD). Amounts shown in other currencies (for example € or $) are approximate and for guidance only.',
          },
          {
            ul: [
              [
                'Booking Confirmation',
                'Your booking is confirmed once you submit it and receive a confirmation email. The partner may cancel a booking they cannot honour; you will then be notified by email (see section 4).',
              ],
              [
                'Price',
                "The total shown before you book is the listing's price multiplied by the number of rental days, or the price for one booking for listings priced per hour, trip or tour. Any discount code accepted at checkout is included in that total.",
              ],
              [
                'Payment',
                'Unless the checkout states otherwise, nothing is paid on Rents.ma. You pay the partner directly, at pickup, delivery or the start of the activity, in cash or as agreed with them. Ask the partner for a receipt.',
              ],
              ['No Booking Fees', 'Rents.ma does not charge customers any booking or service fee.'],
              [
                'Security Deposits',
                'Some partners require a security deposit, for example for vehicles. The amount and conditions are set by the partner and shown on the listing or given by them. The deposit is agreed and settled directly between you and the partner; Rents.ma does not take or hold it.',
              ],
            ],
          },
        ],
      },
      {
        id: 'cancellations',
        title: '4. Cancellations & Changes',
        icon: 'solar:restart-square-bold-duotone',
        blocks: [
          {
            ul: [
              [
                'Free Cancellation',
                'You can cancel free of charge from your account until 24 hours before the scheduled start of the booking.',
              ],
              [
                'Less Than 24 Hours Before',
                'The booking can no longer be cancelled online. Contact the partner directly; any conditions are agreed with them.',
              ],
              [
                'Changes',
                'To change dates or details, contact the partner. Where the change is not possible, you can cancel (within the period above) and make a new booking.',
              ],
              [
                'Cancellation by the Partner',
                'If a partner cancels your booking, you receive an email and the booking shows as cancelled in your account. You can then book another listing.',
              ],
              [
                'Refunds',
                'Since nothing is paid on Rents.ma in advance, there is normally nothing to refund. If you paid a partner directly, any refund is a matter between you and that partner.',
              ],
            ],
          },
        ],
      },
      {
        id: 'responsibilities',
        title: '5. Partner & Customer Conduct',
        icon: 'solar:user-speak-bold-duotone',
        blocks: [
          {
            p: 'Community integrity is paramount. Users agree to respect what they rent or book, keep to agreed times, and fulfill safety obligations:',
          },
          {
            ul: [
              [
                'Vehicle Use',
                'Valid Moroccan or recognized International Driving Permits are mandatory. Drivers must adhere to speed regulations and road codes.',
              ],
              [
                'Property Care',
                'Customers must return equipment and leave accommodations in clean, orderly condition and report any accidental damage immediately.',
              ],
              ['Activities', "Follow the partner's instructions and safety rules during activities."],
              [
                'Prohibited Actions',
                'Subletting, illegal activities, hazardous material transport, or unauthorized third-party transfers are strictly forbidden.',
              ],
            ],
          },
        ],
      },
      {
        id: 'jurisdiction',
        title: '6. Liability & Governing Law',
        icon: 'solar:scale-bold-duotone',
        blocks: [
          {
            p: 'These Terms are governed by and construed in accordance with the laws of the Kingdom of Morocco.',
          },
          {
            p: 'Any disputes arising out of or in connection with the use of Rents.ma services shall fall under the exclusive jurisdiction of the competent courts in Agadir, Morocco.',
          },
        ],
      },
    ],
  },
  fr: {
    updated: 'Mise à jour : décembre 2026',
    title: "Conditions d'utilisation",
    intro:
      'Veuillez lire attentivement ces conditions avant d’utiliser Rents.ma. Elles précisent vos droits, vos responsabilités et les règles de location au Maroc.',
    tocLabel: 'SOMMAIRE',
    sections: [
      {
        id: 'acceptance',
        title: "1. Acceptation et conditions d'accès",
        icon: 'solar:clipboard-check-bold-duotone',
        blocks: [
          {
            p: "Bienvenue sur Rents.ma. En créant un compte, en consultant des annonces ou en effectuant une réservation, vous acceptez de respecter les présentes conditions d'utilisation et d'y être lié.",
          },
          {
            ul: [
              [
                'Âge minimum',
                'Vous devez avoir au moins 18 ans (ou 21 ans pour certaines locations de véhicules, selon les exigences des assureurs locaux) pour conclure un contrat valable en droit marocain.',
              ],
              [
                'Exactitude du compte',
                "Vous vous engagez à fournir lors de l'inscription des informations d'identité exactes, à jour et complètes, et à maintenir votre profil à jour.",
              ],
            ],
          },
        ],
      },
      {
        id: 'platform-role',
        title: '2. Rôle de la plateforme',
        icon: 'solar:buildings-bold-duotone',
        blocks: [
          {
            p: 'Rents.ma exploite une plateforme en ligne qui met en relation des sociétés locales indépendantes proposant des locations et des activités (les « Partenaires ») avec des personnes souhaitant louer un véhicule, du matériel ou un bien, ou réserver une activité (les « Clients »).',
          },
          {
            p: "Sauf mention contraire, Rents.ma n'est ni propriétaire, ni exploitant, ni fournisseur des véhicules, biens, équipements ou activités proposés. Le contrat de location ou d'activité est conclu directement entre le Partenaire et le Client.",
          },
        ],
      },
      {
        id: 'bookings-payments',
        title: '3. Réservations, paiement et caution',
        icon: 'solar:card-send-bold-duotone',
        blocks: [
          {
            p: "Les prix affichés sur Rents.ma sont fixés par chaque partenaire et indiqués en dirhams marocains (MAD). Les montants affichés dans d'autres devises (par exemple en € ou en $) sont approximatifs et donnés à titre indicatif.",
          },
          {
            ul: [
              [
                'Confirmation de la réservation',
                "Votre réservation est confirmée dès son envoi et la réception d'un e-mail de confirmation. Le partenaire peut annuler une réservation qu'il ne peut pas honorer ; vous en êtes alors informé par e-mail (voir la section 4).",
              ],
              [
                'Prix',
                "Le total affiché avant la réservation correspond au prix de l'annonce multiplié par le nombre de jours de location, ou au prix d'une réservation pour les annonces facturées à l'heure, au trajet ou à la visite. Tout code promo accepté lors de la réservation est inclus dans ce total.",
              ],
              [
                'Paiement',
                "Sauf indication contraire lors de la réservation, rien n'est payé sur Rents.ma. Vous payez directement le partenaire, à la prise en charge, à la livraison ou au début de l'activité, en espèces ou selon ce qui est convenu avec lui. Demandez-lui un reçu.",
              ],
              [
                'Aucuns frais de réservation',
                'Rents.ma ne facture aux clients aucuns frais de réservation ni de service.',
              ],
              [
                'Caution',
                "Certains partenaires demandent une caution, par exemple pour les véhicules. Son montant et ses conditions sont fixés par le partenaire et indiqués sur l'annonce ou communiqués par lui. La caution est convenue et réglée directement entre vous et le partenaire ; Rents.ma ne la perçoit ni ne la détient.",
              ],
            ],
          },
        ],
      },
      {
        id: 'cancellations',
        title: '4. Annulation et modifications',
        icon: 'solar:restart-square-bold-duotone',
        blocks: [
          {
            ul: [
              [
                'Annulation gratuite',
                "Vous pouvez annuler gratuitement depuis votre compte jusqu'à 24 heures avant le début prévu de la réservation.",
              ],
              [
                'Moins de 24 heures avant',
                'La réservation ne peut plus être annulée en ligne. Contactez directement le partenaire ; les éventuelles conditions sont à convenir avec lui.',
              ],
              [
                'Modifications',
                "Pour modifier les dates ou d'autres détails, contactez le partenaire. Si la modification n'est pas possible, vous pouvez annuler (dans le délai ci-dessus) et effectuer une nouvelle réservation.",
              ],
              [
                'Annulation par le partenaire',
                'Si un partenaire annule votre réservation, vous recevez un e-mail et la réservation apparaît comme annulée dans votre compte. Vous pouvez alors réserver une autre annonce.',
              ],
              [
                'Remboursements',
                "Rien n'étant payé à l'avance sur Rents.ma, il n'y a normalement rien à rembourser. Si vous avez payé directement un partenaire, tout remboursement relève de vous et de ce partenaire.",
              ],
            ],
          },
        ],
      },
      {
        id: 'responsibilities',
        title: '5. Comportement des partenaires et des clients',
        icon: 'solar:user-speak-bold-duotone',
        blocks: [
          {
            p: 'Le respect mutuel est essentiel. Les utilisateurs s’engagent à respecter ce qu’ils louent ou réservent, les horaires convenus et les règles de sécurité :',
          },
          {
            ul: [
              [
                'Utilisation des véhicules',
                'Un permis de conduire marocain valide ou un permis international reconnu est obligatoire. Les conducteurs doivent respecter les limitations de vitesse et le code de la route.',
              ],
              [
                'Soin des biens',
                'Les clients doivent rendre le matériel et laisser les logements propres et en bon état, et signaler immédiatement tout dommage accidentel.',
              ],
              ['Activités', 'Suivez les consignes et les règles de sécurité du partenaire pendant les activités.'],
              [
                'Actions interdites',
                'La sous-location, les activités illégales, le transport de matières dangereuses et toute cession non autorisée à un tiers sont strictement interdits.',
              ],
            ],
          },
        ],
      },
      {
        id: 'jurisdiction',
        title: '6. Responsabilité et droit applicable',
        icon: 'solar:scale-bold-duotone',
        blocks: [
          {
            p: 'Les présentes conditions sont régies par le droit du Royaume du Maroc et interprétées conformément à celui-ci.',
          },
          {
            p: "Tout litige né de l'utilisation des services de Rents.ma ou en lien avec celle-ci relève de la compétence exclusive des tribunaux compétents d'Agadir, Maroc.",
          },
        ],
      },
    ],
  },
};
