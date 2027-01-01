/** Englische Fassung der häufigen Fragen. Die deutsche steht in LandingPage.jsx und FuerGaestePage.jsx, bitte immer beide ändern. */
import { Link } from 'react-router-dom'

const linkCls = 'underline text-accent'

export const LANDING_FAQS_EN = [
  {
    title: 'Before you start',
    items: [
      {
        q: 'How many teams do I need?',
        a: 'Ideally at least 9 teams, so 18 people. Then normally nobody meets twice, only with exactly 10 teams it doesn’t quite work out. It is possible from 3 teams, but then some will meet more than once. There is no fixed upper limit, we have tested it with up to 60 teams.',
      },
      {
        q: 'Does the number of teams have to be divisible by 3?',
        a: 'No. If it doesn’t divide evenly, there will be 2 or 4 teams instead of 3 at some tables. Every team still has a seat for every course.',
      },
      {
        q: 'Can I take part myself as the organiser?',
        a: 'Yes. Just register your own team through the guest link, like everyone else.',
      },
      {
        q: 'When should I invite the guests?',
        a: 'Send the link around about three to four weeks in advance. Close registration roughly a week before the evening and then send out the plans, so everyone has enough time to shop.',
      },
      {
        q: 'Which times work well?',
        a: 'The default times are 18:00, 19:30 and 21:00. That leaves a good hour to eat each course and then time to get to the next place. If the homes are far apart, leave more time in between.',
      },
      {
        q: 'Dessert: all together or in small groups?',
        a: 'All together is a lovely way to end the evening, but you need a place that fits everyone. The dessert teams prepare it at home and bring it along. If you don’t have such a place, choose small groups, and dessert will be eaten at the teams’ homes too. You can also decide this later, when you create the plan.',
      },
      {
        q: 'Does this work in any city?',
        a: 'Yes. The evening is easiest if everyone lives in the same area. You can view the routes by bike anywhere, but public transport connections only in Berlin and Brandenburg.',
      },
      {
        q: 'What does it cost?',
        a: 'Nothing. Neither you nor your guests need an account. Each team usually pays for the ingredients for its own course.',
      },
    ],
  },
  {
    title: 'Registrations',
    items: [
      {
        q: 'Can I change registrations or add them myself?',
        a: 'Yes. You can edit or remove any registration on your admin page. If you want to add a team yourself, fill in the registration through the guest link and check with the team first that they agree.',
      },
      {
        q: 'I already have registrations, for example from Google Forms. Does that work too?',
        a: <>Yes. Export them as a CSV file with one row per team and <Link to="/tool" className={linkCls}>upload it here</Link>. Helpful columns are names, address, doorbell name, mobile number, email, diet and allergies.</>,
      },
      {
        q: 'How do I get back to my dinner later?',
        a: 'In the same browser you will find it on the home page under “Your dinners”. On any other device you need your admin link. It’s best to email it to yourself right after creating the dinner, and not to share it.',
      },
    ],
  },
  {
    title: 'Plan and messages',
    items: [
      {
        q: 'How are the teams assigned?',
        a: 'First we make sure that teams don’t meet twice if possible. After that, short distances and similar diets at the table count. If a team has said it cannot cook a certain course, we take that into account where possible.',
      },
      {
        q: 'Can I adjust the plan myself?',
        a: 'Yes. Before creating the plan you can choose which teams should not eat together. In the finished plan you can swap individual seats and courses or reshuffle everything.',
      },
      {
        q: 'What about allergies and different diets?',
        a: 'The registration form asks about them. Whoever is cooking can read in their message whether the course should be vegetarian or vegan and which allergies there are at the table.',
      },
      {
        q: 'How do the guests get their plan?',
        a: 'You send it. There is a finished message for every team with times, addresses and the course they cook, in English or German. One click opens WhatsApp or your email app, and you press send yourself. Nothing is sent automatically.',
      },
      {
        q: 'What if a team cancels?',
        a: 'If you find a replacement, edit the registration and enter the new team there. The tables then stay the same. Without a replacement, remove the registration and the plan will be reshuffled. In both cases, open the plan afterwards and click “Apply”. When sending, you can see which teams need a new message.',
      },
      {
        q: 'Can I open the plan on another device?',
        a: 'No, the plan only exists in the browser you created it in, and it is deleted if you don’t open it for 30 days. Download it as a PDF to be safe. You can reach the registrations from anywhere with the admin link.',
      },
    ],
  },
  {
    title: 'Data',
    items: [
      {
        q: 'Where is the data stored, and who can see it?',
        a: <>The registrations are stored in a database in the EU (Supabase). Everyone who has your admin link can see them, and so can the operator of this website. If you upload a CSV file instead, the registrations stay in your browser. For the map and routes, addresses are sent to map services without names. You can find more in the <Link to="/datenschutz" className={linkCls}>privacy policy</Link>.</>,
      },
      {
        q: 'How do I delete everything after the evening?',
        a: 'At the very bottom of your admin page you can delete the dinner with all its registrations. A plan saved in this browser is deleted too. Downloaded files and sent messages are not affected.',
      },
    ],
  },
]

export const GUEST_FAQS_EN = [
  {
    title: 'Registration',
    items: [
      {
        q: 'Can I register on my own?',
        a: 'No, a team consists of two or three people. If you don’t have anyone yet, ask the person who invited you. Maybe someone else is looking too.',
      },
      {
        q: 'Our flat is small. Can we still take part?',
        a: 'Yes. You only need space for about 6 people, and they don’t have to sit at a proper dining table. If it really isn’t possible at your place, you can also cook at a friend’s. In that case, enter their address and doorbell name when you register.',
      },
      {
        q: 'Can I choose which course I prepare?',
        a: 'Usually not, the course is assigned to you. If there is a course you cannot cook, for example because you have no oven, you can rule it out when you register. This is taken into account where possible.',
      },
      {
        q: 'What does it cost to take part?',
        a: 'Registering through this website is free. Each team usually pays for the ingredients for the course it cooks.',
      },
      {
        q: 'What if we need to change something or cancel?',
        a: 'Contact the person who invited you. They can change or remove your registration. Please let them know as early as possible, because other teams are counting on your food. Ideally, suggest a team that can take your place.',
      },
      {
        q: 'Who can see our data?',
        a: <>The organisers and the operator of this website can see all details. Teams you eat with may learn your address and doorbell name. Whoever cooks for you will learn about your allergies. You can find more in the <Link to="/datenschutz" className={linkCls}>privacy policy</Link>.</>,
      },
    ],
  },
  {
    title: 'Before the evening',
    items: [
      {
        q: 'When do we find out where to go and what to cook?',
        a: 'You will get your personal plan before the evening, often about a week in advance. It lists the time, address and doorbell name for each course and what you need to prepare. If it hasn’t arrived shortly before the evening, ask the organisers.',
      },
      {
        q: 'Do we know in advance who we will meet?',
        a: 'No, and that’s the fun of it! The plan only shows the addresses and the name on the doorbell. You’ll find out who else is at the table when you get there.',
      },
      {
        q: 'How many people do we need to cook for?',
        a: 'Usually about 6 people, including yourselves. The exact number is in your plan. Feel free to be generous, a good rule of thumb is 20 to 30% more than you think.',
      },
      {
        q: 'How do we know what our guests eat?',
        a: 'Your plan tells you whether your course should be vegetarian or vegan and which allergies or intolerances there are. If it doesn’t mention any, you can cook whatever you like.',
      },
      {
        q: 'What is good to cook?',
        a: 'Ideally something you can finish in advance and then just warm up or serve. That way you can sit at the table instead of standing in the kitchen. For a shared dessert, choose something that is easy to transport.',
      },
      {
        q: 'We cook the main course but are guests ourselves before that. How does that work?',
        a: 'Prepare everything before you go to the starter, and leave there a few minutes early. Then you only need to warm things up at home before your guests ring the bell.',
      },
      {
        q: 'Do we need to bring anything?',
        a: 'Only if you prepare dessert for everyone, then you take it along to the shared location. Drinks are usually provided by the team that is cooking. If something else is planned, the organisers will tell you.',
      },
    ],
  },
  {
    title: 'On the evening',
    items: [
      {
        q: 'How long does a course take?',
        a: 'There are usually about 90 minutes between two courses, including the time to get there. So leave in good time and allow 20 to 30 minutes to change places. The exact times are in your plan.',
      },
      {
        q: 'What do we do if we are late or can’t find the address?',
        a: 'Call the organisers. There is often a number for this in your plan, so it’s best to save it beforehand.',
      },
      {
        q: 'How does the evening end?',
        a: 'With dessert. Usually everyone meets in one place for it, sometimes it is served in small groups again. Your plan tells you what is planned for your evening.',
      },
    ],
  },
]
