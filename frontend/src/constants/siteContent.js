/**
 * All text of the public pages. It speaks to hospital owners, doctors, patients and suppliers:
 * say what they gain, in their words. Only promise what the app really does.
 */
export const NAV = [
  { to: "/", label: "Home" },
  { to: "/features", label: "Features" },
  { to: "/find-care", label: "Find care" },
];

/** Contact form on the Home page. */
export const CONTACT_PATH = "/#contact";

/** Opening of the Features page: for groups that run more than one hospital. */
export const NETWORK = {
  title: "All your hospitals in one clear view",
  text: "Run one hospital or a whole group. See how every location is doing, then step into any one of them with a click.",
  points: [
    { title: "Grow without starting over", text: "Add a new hospital, invite its administrator by email and it is ready to set up." },
    { title: "Compare at a glance", text: "See which hospital is busy, which department leads and where doctors wait for approval." },
    { title: "Follow the money", text: "Booking fees, pharmacy bills and supplier purchases, for the group or for one hospital." },
    { title: "One place for the rules", text: "Set the booking fee, online payments and the messages people receive, once for everyone." },
  ],
};

export const AUDIENCES = [
  {
    id: "hospitals", label: "Hospitals", title: "See your whole hospital on one screen",
    text: "Know who is coming in today, what has been paid, which prescriptions are waiting and which medicines are running low, without calling a single department.",
    points: ["Reception books walk-ins in cash or online", "The pharmacy bills straight from the prescription", "Stock counts itself down with every sale", "You decide which doctors join your team"],
  },
  {
    id: "doctors", label: "Doctors", title: "More time for the patient in front of you",
    text: "Your day is laid out before it starts. Accept a visit, suggest a better time or decline it, then prescribe in a few clicks from medicines your hospital really has.",
    points: ["Today's patients in one clear list", "Nobody is booked in without your approval", "Clear, typed prescriptions every time", "Missing a medicine? Ask the pharmacy for it"],
  },
  {
    id: "patients", label: "Patients", title: "Your doctor is a few taps away",
    text: "Find the right department, choose a doctor you trust and book the time that suits you. Every prescription stays in your account, so nothing gets lost in a drawer.",
    points: ["Book from home, day or night", "Pay the booking fee safely online", "Prescriptions delivered to your email", "Your visits and payments, always at hand"],
  },
  {
    id: "suppliers", label: "Suppliers", title: "Hospitals order. You deliver. You get paid.",
    text: "Put your products in front of hospitals and receive their orders in one place, with a clear view of what to send next and what is still to be paid.",
    points: ["Offer your products to every hospital on EasyTreat", "One order holds everything a hospital needs", "See paid and unpaid orders at a glance", "Spot low stock before it costs you a sale"],
  },
];

export const FAQS = [
  { group: "For hospitals", q: "How do we bring EasyTreat to our hospital?", a: "Get in touch and tell us about your hospital. We add it to EasyTreat and send your administrator an email to set a password. From there you add your departments and welcome your doctors." },
  { group: "For hospitals", q: "Can we still see patients who walk in?", a: "Of course. Reception registers them on the spot, books the visit and takes the fee in cash or online." },
  { group: "For hospitals", q: "Will other hospitals see our patients?", a: "No. Your staff work with your hospital's own patients, appointments and stock, and other hospitals work with theirs." },
  { group: "For patients", q: "How soon will I know my visit is confirmed?", a: "As soon as the doctor accepts it. You will see a notification in your account. If the time does not work for the doctor, you will see the reason." },
  { group: "For patients", q: "Where do I find my prescription?", a: "In your email and in your EasyTreat account. Open it or download it whenever you need it." },
  { group: "For patients", q: "Can I visit more than one hospital?", a: "Yes. Register with each hospital using the same email, then choose the hospital when you log in." },
  { group: "For patients", q: "I forgot my password. What now?", a: "Choose “Forgot password?” on the login page and we will email you a code to set a new one." },
  { group: "For doctors and suppliers", q: "I am a doctor. How do I join?", a: "Sign up, choose your hospital and add your qualification certificate. The hospital reviews it and welcomes you to the team." },
  { group: "For doctors and suppliers", q: "How do I start supplying hospitals?", a: "Sign up with your company name and licence. You can then offer your products and receive orders from hospitals." },
];

export const PROMISES = [
  { title: "Privacy between hospitals", text: "Your patients are your patients. Each hospital works with its own records, and every person sees only what their job needs." },
  { title: "Doctors you can trust", text: "Every doctor shares a qualification certificate, and the hospital itself decides who joins its team." },
  { title: "Simple enough for day one", text: "Reception, doctors and pharmacy each get their own screen with only their own work on it." },
];
