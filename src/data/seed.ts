import { addDays, dayKey, HOUR, MINUTE } from '../domain/dates';
import type { AppState, CallPost, CallResult, Post, TextPost, Topic, User } from '../domain/types';

/**
 * Demo content. All people are fictional, and results are invented.
 * Times are relative to `now` so the feed looks current on first load, and
 * claims avoid fixed dates and prices so they don't go stale.
 */

const VIEWER = 'sam';

const people: (Omit<User, 'joinedAt'> & { joinedDaysAgo: number })[] = [
  {
    id: 'sam',
    handle: 'samrivera',
    name: 'Sam Rivera',
    bio: 'Box scores on weeknights, brake jobs on weekends. Trying to say it before it happens.',
    joinedDaysAgo: 140,
    avatar: { color: '#3d7fc4', striped: false },
  },
  {
    id: 'priya',
    handle: 'priyaraman',
    name: 'Priya Raman',
    bio: 'Rates, semis and one options trade I will never discuss.',
    joinedDaysAgo: 420,
    avatar: { color: '#7a4fb0', striped: true },
  },
  {
    id: 'marcus',
    handle: 'mbell_hoops',
    name: 'Marcus Bell',
    bio: 'Former D3 point guard, current league pass addict. I watch the second unit.',
    joinedDaysAgo: 390,
    avatar: { color: '#d9742b', striped: false },
  },
  {
    id: 'elena',
    handle: 'elenak_garage',
    name: 'Elena Kowalczyk',
    bio: 'Independent shop owner. I can hear your wheel bearing from here.',
    joinedDaysAgo: 310,
    avatar: { color: '#8c2f45', striped: false },
  },
  {
    id: 'theo',
    handle: 'theolindqvist',
    name: 'Theo Lindqvist',
    bio: 'Tire strategy apologist. Grand prix weekends and endurance racing.',
    joinedDaysAgo: 265,
    avatar: { color: '#2a8f88', striped: true },
  },
  {
    id: 'jo',
    handle: 'jookafor',
    name: 'Jo Okafor',
    bio: 'Big calls, no hedging. My record is public and I have made peace with it.',
    joinedDaysAgo: 350,
    avatar: { color: '#c2527f', striped: true },
  },
  {
    id: 'wei',
    handle: 'weitan',
    name: 'Wei Tan',
    bio: 'Autos analyst by day. EV margins, charging networks, dealer lots.',
    joinedDaysAgo: 220,
    avatar: { color: '#4a63c9', striped: false },
  },
];

type OpenRow = [
  author: string,
  hoursAgo: number,
  topic: Topic,
  claim: string,
  settlesInDays: number,
  agrees: number,
  doubts: number,
  reasoning?: string,
];

const openCalls: OpenRow[] = [
  ['marcus', 0.4, 'sports', 'The Thunder hold their next opponent under 100', 2, 212, 88, 'Second game of a road back-to-back for the other side, and OKC gets its best perimeter defender back.'],
  ['priya', 2.2, 'finance', 'The 10-year Treasury yield ends the month lower than it is today', 24, 341, 297, 'Auction demand has been better than the headlines. Positioning is still leaning the other way.'],
  ['theo', 5, 'cars', 'The next grand prix is won from outside the front row', 9, 158, 131, 'High degradation, long pit straight, and nobody trusts the hard tire. That is an overcut race.'],
  ['jo', 7.5, 'sports', 'The Cowboys win their next game by 14 or more', 4, 61, 402],
  ['wei', 11, 'cars', 'Another major automaker delays an EV launch before the quarter ends', 41, 519, 74, 'Three suppliers have cut battery guidance in a month. The launch calendars have not caught up yet.'],
  ['elena', 21, 'cars', 'Toyota adds a hybrid-only version of one more truck or SUV this year', 88, 276, 39],
  ['priya', 30, 'finance', 'Nvidia moves more than 6% the day after its next earnings', 33, 402, 210],
  ['sam', 44, 'sports', 'The Celtics win at least four of their next five', 6, 34, 27, 'Soft stretch at home and the bench is finally healthy.'],
  ['jo', 52, 'finance', 'Bitcoin sets a new all-time high within 60 days', 58, 188, 264, 'I said what I said.'],
  ['marcus', 75, 'sports', 'A play-in team wins a first-round playoff series this season', 120, 97, 340],
  ['sam', 24 * 9, 'cars', 'My local dealer drops the Civic Type R below sticker', 0, 12, 45, 'It has been sitting by the service bay for two months.'],
];

type SettledRow = [
  author: string,
  madeDaysAgo: number,
  settledDaysAgo: number,
  topic: Topic,
  claim: string,
  result: CallResult,
  agrees: number,
  doubts: number,
  reasoning?: string,
];

const settledCalls: SettledRow[] = [
  // Priya: 8 of 10
  ['priya', 12, 1, 'finance', 'The S&P 500 closes this week higher than it opened', 'hit', 288, 201, 'Breadth improved three days running before anyone wrote about it.'],
  ['priya', 26, 6, 'finance', 'Core inflation comes in at or below consensus', 'hit', 310, 180],
  ['priya', 40, 14, 'finance', 'Regional banks outperform the big four this month', 'miss', 142, 260],
  ['priya', 58, 29, 'finance', 'The Fed holds rates at its next meeting', 'hit', 603, 88],
  ['priya', 77, 48, 'finance', 'AMD beats revenue estimates', 'hit', 355, 121],
  ['priya', 95, 66, 'finance', 'Gold finishes the month up', 'hit', 214, 133],
  ['priya', 120, 90, 'finance', 'Small caps beat large caps over the next 30 days', 'miss', 176, 190],
  ['priya', 142, 111, 'finance', 'The dollar index weakens this month', 'hit', 160, 148],
  ['priya', 171, 140, 'finance', 'At least one megacap announces a new buyback this earnings season', 'hit', 418, 42],
  ['priya', 200, 169, 'finance', 'Oil ends the month below where it started', 'hit', 199, 164],

  // Marcus: 8 of 12
  ['marcus', 5, 2, 'sports', 'The Knicks win the rebounding battle by double digits', 'hit', 143, 96],
  ['marcus', 11, 8, 'sports', 'The Nuggets sweep their road trip', 'miss', 120, 188, 'Altitude does not travel, but that passing does.'],
  ['marcus', 19, 15, 'sports', 'A rookie drops 30 this week', 'hit', 231, 77],
  ['marcus', 33, 24, 'sports', 'The Timberwolves finish the month with a top-five defense', 'hit', 187, 64],
  ['marcus', 47, 40, 'sports', 'The Lakers lose two of their next three', 'hit', 298, 254],
  ['marcus', 61, 52, 'sports', 'The Suns go .500 or better on this homestand', 'miss', 154, 99],
  ['marcus', 80, 70, 'sports', 'Indiana leads the league in pace for the month', 'hit', 121, 58],
  ['marcus', 98, 88, 'sports', 'The Bucks make a trade before the deadline', 'hit', 377, 65],
  ['marcus', 130, 101, 'sports', 'The home team wins Game 1 in every series', 'miss', 88, 312],
  ['marcus', 150, 128, 'sports', 'The Heat reach the second round', 'miss', 102, 199],
  ['marcus', 182, 160, 'sports', 'Orlando wins more games than last season', 'hit', 265, 44],
  ['marcus', 210, 190, 'sports', 'The Cavaliers take the season series against Boston', 'hit', 119, 143],

  // Elena: 6 of 7
  ['elena', 16, 3, 'cars', 'That Subaru recall gets expanded to another model year', 'hit', 164, 22, 'Same part number, same supplier. I have three of them on lifts right now.'],
  ['elena', 45, 20, 'cars', 'Used pickup prices fall this month', 'hit', 208, 91],
  ['elena', 70, 43, 'cars', 'Mazda keeps the manual Miata for another model year', 'hit', 512, 31],
  ['elena', 99, 72, 'cars', 'Ford raises the price of the Maverick again', 'hit', 344, 57],
  ['elena', 128, 97, 'cars', 'A mainstream brand brings back physical climate buttons', 'hit', 690, 48],
  ['elena', 160, 130, 'cars', 'The new Tacoma gets through the quarter without a recall', 'miss', 132, 140],
  ['elena', 190, 161, 'cars', 'Hybrid sales outgrow EV sales this quarter', 'hit', 421, 86],

  // Theo: 5 of 9
  ['theo', 13, 4, 'cars', 'A safety car appears in the first ten laps', 'hit', 199, 80],
  ['theo', 27, 18, 'cars', 'McLaren locks out the front row', 'miss', 175, 158],
  ['theo', 41, 32, 'cars', 'Ferrari runs a two-stop while everyone else stretches one', 'hit', 233, 61, 'This is less a prediction than a pattern.'],
  ['theo', 62, 53, 'cars', 'Porsche takes the class win in the next endurance round', 'hit', 140, 92],
  ['theo', 84, 75, 'cars', 'Rain affects qualifying', 'miss', 121, 96],
  ['theo', 105, 96, 'cars', 'Fewer than two retirements on Sunday', 'miss', 87, 109],
  ['theo', 133, 124, 'cars', 'Williams scores with both cars', 'hit', 156, 171],
  ['theo', 155, 146, 'cars', 'The fastest lap comes from a midfield car', 'miss', 78, 94],
  ['theo', 176, 167, 'cars', 'Mercedes brings a new floor to the next European round', 'hit', 202, 38],

  // Jo: 3 of 11, on a run of three misses
  ['jo', 6, 1, 'sports', 'The Jets win outright as road underdogs', 'miss', 41, 366, 'Nobody believes in this team except me and one guy named Dale.'],
  ['jo', 14, 7, 'sports', 'The Bears score 35', 'miss', 52, 290],
  ['jo', 21, 13, 'sports', 'There will be a safety in the Monday night game', 'miss', 30, 411],
  ['jo', 36, 27, 'sports', 'The Lions cover on the road', 'hit', 188, 120],
  ['jo', 54, 39, 'finance', 'GameStop doubles by the end of the month', 'miss', 77, 508],
  ['jo', 73, 60, 'sports', 'The Browns start a different quarterback next week', 'hit', 290, 81],
  ['jo', 92, 81, 'sports', 'A kicker wins player of the week', 'miss', 66, 178],
  ['jo', 115, 100, 'cars', 'Someone buys a Cybertruck in my building', 'hit', 94, 60, 'It is parked across two spots. I have never been so unhappy to be right.'],
  ['jo', 139, 122, 'sports', 'The Raiders finish the month undefeated', 'miss', 23, 377],
  ['jo', 163, 150, 'sports', 'Overtime in both conference games', 'miss', 35, 298],
  ['jo', 188, 170, 'finance', 'The market drops 5% in a single day this month', 'miss', 58, 320],

  // Wei: 5 of 7
  ['wei', 24, 9, 'finance', 'Tesla deliveries come in under consensus', 'hit', 330, 285],
  ['wei', 50, 22, 'cars', 'Rivian reaffirms its production guidance', 'hit', 188, 97],
  ['wei', 74, 45, 'finance', 'GM raises its full-year outlook', 'hit', 241, 109],
  ['wei', 103, 76, 'cars', 'Average new-car transaction price falls this month', 'miss', 170, 144],
  ['wei', 126, 98, 'cars', 'A new charging partnership is announced this month', 'hit', 298, 33],
  ['wei', 149, 121, 'finance', 'Auto loan delinquencies tick down this quarter', 'miss', 71, 205],
  ['wei', 180, 152, 'cars', 'BYD launches in another European market this quarter', 'hit', 367, 40],

  // Sam, the viewer: 4 of 6
  ['sam', 18, 5, 'sports', 'The Bruins win both ends of the back-to-back', 'hit', 21, 30],
  ['sam', 35, 23, 'finance', 'Costco beats earnings estimates', 'hit', 48, 9],
  ['sam', 56, 44, 'sports', 'The Red Sox call up a top prospect this month', 'miss', 26, 19],
  ['sam', 78, 65, 'cars', 'My 2009 Accord passes inspection on the first try', 'hit', 17, 52, 'New ball joints, fresh bulbs, and a quiet word with the check engine light.'],
  ['sam', 101, 89, 'finance', 'Mortgage rates drop below where they started the month', 'miss', 33, 28],
  ['sam', 125, 110, 'sports', 'The Patriots win the coin toss and still lose', 'hit', 40, 11],
];

type TextRow = [author: string, hoursAgo: number, topic: Topic | null, likes: number, body: string];

const textPosts: TextRow[] = [
  ['elena', 1.1, 'cars', 184, 'Customer said the noise "went away on its own." The noise was the brake pad. The brake pad is what went away.'],
  ['wei', 3.6, 'finance', 97, 'Walked four dealer lots this morning. Plenty of three-row SUVs, almost no hybrids. Inventory reports will say "balanced." It is not balanced.'],
  ['marcus', 6.1, 'sports', 263, 'Stop checking the box score and watch who takes the ball with 18 on the clock. That tells you who the coach trusts.'],
  ['jo', 9.2, 'sports', 611, 'Three misses in a row. I will be making no adjustments at this time.'],
  ['priya', 14, 'finance', 142, 'Being right for the wrong reason still counts on your record. It should still bother you.'],
  ['theo', 26, 'cars', 88, 'Rewatched the whole race with the sound off and only the timing screen up. Completely different story from lap 20 on.'],
  ['sam', 38, 'cars', 23, 'Did the brakes myself. Total savings: $340. Total cost of tools I now own: $410.'],
  ['elena', 58, 'cars', 305, 'If your "lifetime" transmission fluid is older than your kid, please change it.'],
  ['wei', 96, 'cars', 74, 'Rented an EV for a 600-mile trip. The car was great. Two of the five chargers were not.'],
  ['sam', 24 * 7, null, 31, 'New rule: if I think it, I have to post it before it happens. No more "I knew it" from the couch.'],
];

export function createSeed(now = Date.now()): AppState {
  const posts: Post[] = [
    ...textPosts.map(
      ([authorId, hoursAgo, topic, likes, body], i): TextPost => ({
        kind: 'text',
        id: `seed-text-${i}`,
        authorId,
        createdAt: now - hoursAgo * HOUR,
        body,
        topic,
        likes,
      }),
    ),
    ...openCalls.map(
      ([authorId, hoursAgo, topic, claim, settlesIn, agrees, doubts, reasoning = ''], i): CallPost => ({
        kind: 'call',
        id: `seed-open-${i}`,
        authorId,
        createdAt: now - hoursAgo * HOUR,
        claim,
        reasoning,
        topic,
        settlesOn: dayKey(addDays(now, settlesIn)),
        outcome: null,
        agrees,
        doubts,
      }),
    ),
    ...settledCalls.map(
      ([authorId, madeAgo, settledAgo, topic, claim, result, agrees, doubts, reasoning = ''], i): CallPost => {
        // Nudge each one so they don't all share a time of day.
        const settledAt = addDays(now, -settledAgo) - i * 7 * MINUTE;
        return {
          kind: 'call',
          id: `seed-settled-${i}`,
          authorId,
          createdAt: addDays(now, -madeAgo) - i * 7 * MINUTE,
          claim,
          reasoning,
          topic,
          settlesOn: dayKey(settledAt),
          outcome: { result, at: settledAt },
          agrees,
          doubts,
        };
      },
    ),
  ];

  return {
    viewerId: VIEWER,
    users: people.map(({ joinedDaysAgo, ...user }) => ({
      ...user,
      joinedAt: addDays(now, -joinedDaysAgo),
    })),
    posts,
    likedPostIds: ['seed-text-0'],
    sides: { 'seed-open-1': 'agree' },
  };
}
