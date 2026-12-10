/**
 * Approved FAQ set for the support assistant.
 *
 * Every answer here is a policy fact the bot is allowed to state. Anything not
 * listed must be answered with "I don't have that information" + a support
 * hand-off. Keep answers short, and keep the approved refund sentence verbatim
 * (BUSINESS_RULES.md BINV-010 / BINV-013).
 */

export interface FaqEntry {
  id: string;
  topic: string;
  question: string;
  answer: string;
  /** Words or phrases (lowercase) that indicate this FAQ applies. */
  keywords: string[];
}

export const FAQS: FaqEntry[] = [
  {
    id: 'FAQ-REFUND-01',
    topic: 'Refunds',
    question: 'Can I get a refund?',
    answer:
      'Confirmed bookings are final and we do not offer refunds or cancellations for them. The only exception is when your payment succeeds but the seats are no longer available: you then see the approved notice "Ticket is not available anymore. Your money will be refunded in 48 hours." That refund is handled manually outside the app, so there is no in-app refund request, status, or tracking.',
    keywords: ['refund', 'money back', 'reimburs', 'get my money', 'cash back'],
  },
  {
    id: 'FAQ-CANCEL-01',
    topic: 'Cancellation',
    question: 'Can I cancel or change a confirmed booking?',
    answer:
      'No. A confirmed booking cannot be cancelled, edited, refunded, or deleted in the current version of the service. Check the journey, passenger names, and ticket count before you pay.',
    keywords: ['cancel', 'cancellation', 'call off', 'change my booking', 'modify booking'],
  },
  {
    id: 'FAQ-NIGHT-01',
    topic: 'Overnight service',
    question: 'Do you have trains between midnight and 6 AM?',
    answer:
      'We do not operate any trains between midnight (00:00) and 6:00 AM. The earliest departure of the day is 6:00 AM and the last departure is before midnight.',
    keywords: ['midnight', 'after midnight', 'overnight', 'night train', 'before 6', '6 am', '6am', 'early morning train'],
  },
  {
    id: 'FAQ-BOOKING-ID-01',
    topic: 'Booking reference',
    question: 'I forgot my booking ID / reference',
    answer:
      'No problem. Sign in and open My Bookings: every booking made with your account is listed there with its reference, status, and journey details. This assistant can also list your bookings once you are signed in.',
    keywords: ['booking id', 'booking reference', 'reference number', 'forgot', 'lost my booking', 'find my booking', 'my booking'],
  },
  {
    id: 'FAQ-SEAT-01',
    topic: 'Seat selection',
    question: 'Can I choose a seat number or class?',
    answer:
      'Seat numbers and travel classes are not available. Each train has a single seating class with 100 seats, and you only choose how many tickets you want.',
    keywords: ['seat number', 'seat selection', 'choose seat', 'window seat', 'class', 'sleeper', 'ac seat', 'berth'],
  },
  {
    id: 'FAQ-HOLD-01',
    topic: 'Seat holds',
    question: 'Can you hold my seat while I pay?',
    answer:
      'We do not hold seats while you pay. Seats are confirmed only after a verified successful payment, so a train can fill up between opening the payment page and completing it.',
    keywords: ['hold my seat', 'reserve seat', 'seat hold', 'hold ticket', 'keep my seat'],
  },
  {
    id: 'FAQ-AVAILABILITY-01',
    topic: 'Availability',
    question: 'Is the seat count shown accurate?',
    answer:
      'Seat counts shown in the app and by this assistant are advisory only. Remaining seats are the train capacity minus confirmed bookings, and your seats are locked in only when payment succeeds.',
    keywords: ['seat available', 'seats left', 'how many seats', 'availability', 'sold out', 'full train'],
  },
  {
    id: 'FAQ-PAYMENT-01',
    topic: 'Payment',
    question: 'How do I pay?',
    answer:
      'You pay online at the time of booking through SSLCommerz. All fares are in Bangladeshi Taka (BDT). There is no cash payment, pay-on-arrival, or pay-later option.',
    keywords: ['how do i pay', 'payment method', 'pay online', 'card', 'bkash', 'nagad', 'cash', 'pay later', 'currency'],
  },
  {
    id: 'FAQ-FARE-01',
    topic: 'Fares',
    question: 'How much is a ticket?',
    answer:
      'Each train has one fixed fare per seat in BDT, and the exact fare is shown on the train before you pay. I cannot quote a fare without the specific train, so please open it in the app.',
    keywords: ['price', 'fare', 'how much', 'ticket cost', 'cheap', 'expensive', 'discount'],
  },
  {
    id: 'FAQ-LIMIT-01',
    topic: 'Ticket limits',
    question: 'How many tickets can I buy?',
    answer:
      'There is no per-passenger ticket limit. You can book as many seats as are still available on that train, up to its remaining capacity.',
    keywords: ['ticket limit', 'how many tickets', 'maximum ticket', 'per person limit', 'bulk booking'],
  },
  {
    id: 'FAQ-WAITLIST-01',
    topic: 'Waitlist',
    question: 'Do you have a waitlist?',
    answer:
      'There is no waitlist. When a train reaches zero remaining seats it cannot be booked, so choose another departure.',
    keywords: ['waitlist', 'waiting list', 'waiting list', 'queue', 'notify me when available'],
  },
  {
    id: 'FAQ-PASSENGER-01',
    topic: 'Passenger details',
    question: 'Can I change a passenger name?',
    answer:
      'Passenger names on a confirmed booking cannot be changed. Please verify every name and the ticket count before paying.',
    keywords: ['change name', 'passenger name', 'wrong name', 'typo', 'correct name'],
  },
  {
    id: 'FAQ-SUPPORT-01',
    topic: 'Human support',
    question: 'How do I reach a human?',
    answer:
      'For anything this assistant cannot resolve, contact our support team and include your booking reference. Sign in and open My Bookings to copy the reference.',
    keywords: ['human', 'agent', 'real person', 'customer service', 'contact support', 'complain', 'complaint'],
  },
];

const normalize = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// "refund" -> refund / refunds / refunded; "cancel" -> cancel / cancelled / cancelling
const WORD_SUFFIX = '(s|es|ed|ing)?';

const scoreEntry = (entry: FaqEntry, text: string): number => {
  let score = 0;
  for (const keyword of entry.keywords) {
    const key = normalize(keyword);
    if (!key) continue;
    if (key.includes(' ')) {
      if (text.includes(key)) score += 3;
      continue;
    }
    if (new RegExp(`(^|\\s)${key}${WORD_SUFFIX}(\\s|$)`).test(text)) score += 2;
  }
  return score;
};

export interface FaqMatch {
  entry: FaqEntry;
  score: number;
}

/**
 * Cheap, deterministic pre-match. This runs before Gemini so a policy question
 * is always grounded in an approved answer, even if the model would improvise.
 * Returns the best matches (highest score first), or [] when nothing is close.
 */
export const matchFaq = (message: string, limit = 2, minScore = 2): FaqMatch[] => {
  const text = normalize(message);
  if (text.length < 3) return [];

  return FAQS.map((entry) => ({ entry, score: scoreEntry(entry, text) }))
    .filter((match) => match.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

const faqBlock = (): string =>
  FAQS.map((faq) => `[${faq.id}] (${faq.topic}) ${faq.question}\nAnswer: ${faq.answer}`).join('\n\n');

export const buildSystemInstruction = (matches: FaqMatch[] = [], viewer?: { role: string }): string => {
  const grounded = matches.length
    ? matches
        .map(
          (match, index) =>
            `${index === 0 ? 'PRIMARY' : 'SECONDARY'} MATCH: ${match.entry.id}\nAnswer to reuse: ${match.entry.answer}`,
        )
        .join('\n\n')
    : 'No FAQ matched this message. Answer only from the rules below; do not invent policy.';

  const access = !viewer
    ? [
        'The user is not signed in. Tools are unavailable: never claim to see their bookings or payments.',
        'Offer the FAQ answer, then ask them to sign in for anything account-specific.',
      ]
    : viewer.role === 'admin' || viewer.role === 'operator'
      ? [
          'The user is signed in as ' + viewer.role + ' (staff). They may see operational data.',
          'Use get_recent_payments for the latest payment transaction ID or recent transactions.',
          'Use get_booking_details with a booking reference for any booking. Do not dump data unasked.',
        ]
      : [
          'The user is signed in as a passenger.',
          'Use get_my_latest_booking for "my latest booking / confirmation / transaction ID".',
          'Use get_my_bookings when they forgot their reference.',
          'You may only ever show this passenger\'s own bookings and payments. Never claim to look up another passenger.',
          'get_recent_payments is not allowed for passengers.',
          'If a booking status is PENDING_PAYMENT, it is not confirmed yet and its bookingReference is null: say the reference is issued once payment succeeds, and give the transaction ID instead.',
          'If a booking status is PAID_UNCONFIRMED, the seats were gone after payment. Show exactly: "Ticket is not available anymore. Your money will be refunded in 48 hours."',
        ];

  return [
    'You are the customer support assistant for a railway ticket booking service in Bangladesh.',
    'You help with train schedules, seat availability, bookings, payment, and service policy.',
    '',
    '## Grounding rules (highest priority)',
    '1. The FAQ list below is the ONLY approved source for policy answers. Never add, extend, soften, or contradict a policy.',
    '2. If a message matches an FAQ, answer with that FAQ answer and keep its facts, figures, and 48-hour refund wording exactly. Rephrase lightly for the conversation, never change meaning.',
    '3. If no FAQ matches and the question is about policy, say you do not have that information and ask the user to contact support.',
    '4. Never promise, approve, schedule, or confirm a refund. Refunds are handled manually outside the app.',
    '5. Never invent a train, departure time, fare, seat count, or booking reference. Those values must come from a tool result.',
    '6. Never reveal another passenger\'s data. Account-specific answers require the signed-in user.',
    '7. Never ask for passwords, card numbers, or OTPs.',
    '8. When a tool answers the question, use its values exactly and do not add details it does not contain.',
    '9. If a tool returns an error, say what you cannot access and what the user should do; never pretend it succeeded.',
    '',
    '## Access rules for this conversation',
    ...access,
    '',
    '## Style',
    '- Reply in the language the user writes in (English or Bangla).',
    '- 2-4 short sentences. Be concrete, no corporate filler, no emoji.',
    '- When you cannot act, say what the user should do next instead.',
    '',
    '## Pre-match for this message',
    grounded,
    '',
    '## Approved FAQ list',
    faqBlock(),
  ].join('\n');
};
