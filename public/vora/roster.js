export const CHIPS = [
  { id: "all", label: "All" },
  { id: "answer", label: "Answer & book" },
  { id: "win", label: "Win work" },
  { id: "paid", label: "Get paid" },
  { id: "look", label: "Look good online" },
  { id: "team", label: "Run the team" },
  { id: "tidy", label: "Tidy & legal" },
  { id: "care", label: "Customer care" },
];

export const POPULAR = ["front", "sales", "accounts", "cleaner", "ops", "marketing", "reputation", "compliance", "care"];

export const TRADES = {
  all: POPULAR,
  trades: ["compliance", "front", "sales", "accounts", "care", "reputation", "cleaner", "ops", "marketing"],
  cleaners: ["ops", "front", "cleaner", "accounts", "sales", "care", "reputation", "marketing", "compliance"],
  salons: ["front", "care", "reputation", "marketing", "accounts", "sales", "cleaner", "ops", "compliance"],
  shops: ["accounts", "front", "marketing", "reputation", "sales", "care", "cleaner", "ops", "compliance"],
};

const step = (title, line, end) => ({ title, line, end: end || "" });

export const PACKAGES = [
  {
    id: "front",
    name: "Front Desk",
    lead: "rosie",
    who: "Rosie",
    title: "Front Desk Manager",
    pitch: "Every call answered, every job on the calendar.",
    fn: "answer",
    setup: 0,
    monthly: 269,
    checkout: "https://forgottentowns.gumroad.com/l/vora-front-desk",
    loop: [
      step("7:40pm", "The phone rings after hours"),
      step("Dot answers", "Name, address and the job"),
      step("Job card", "The details fill in"),
      step("Diary", "Booked · Thu 9am", "Booked · Thu 9am"),
    ],
    bots: [
      { id: "dot", name: "Dot", role: "Receptionist", line: "Answers calls day and night, takes the name, address and job, takes messages, and books straight into the diary.", loop: [step("Call", "A customer rings"), step("Dot answers", "Name, address, the job"), step("Message", "Passed to you"), step("Diary", "Booked in", "Booked")] },
      { id: "pip", name: "Pip", role: "Customer support", line: "Answers the usual questions on WhatsApp, web chat and email, in your voice.", loop: [step("WhatsApp", "What are your hours?"), step("Pip replies", "Open until 1pm Saturday"), step("Your voice", "Held for your yes"), step("Sent", "You approved it", "Answered")] },
      { id: "tick", name: "Tick", role: "Bookings and reminders", line: "Confirms bookings, sends a reminder the day before, and offers a no-show two new slots.", loop: [step("Reminder", "Tomorrow, 9am"), step("No-show", "The slot goes empty"), step("Two slots", "Thu 2pm or Fri 9am"), step("Rebooked", "Fri 9am", "Rebooked")] },
    ],
  },
  {
    id: "care",
    name: "Muddy Customer Care",
    lead: "muddy",
    who: "Muddy",
    title: "Customer Care Manager",
    pitch: "Every customer question answered, every job followed up.",
    fn: "care",
    setup: 0,
    monthly: 259,
    checkout: "https://forgottentowns.gumroad.com/l/vora-muddy-customer-care",
    loop: [
      step("A question", "A customer writes on the site"),
      step("Natter answers", "Hours, price, then a booking"),
      step("A complaint", "Mend drafts a reply"),
      step("A week later", "Follow checks in", "Checked in"),
    ],
    bots: [
      { id: "natter", name: "Natter", role: "Website and WhatsApp chat", line: "Answers questions on the website and WhatsApp, and books inquiries.", loop: [step("Chat", "A question on the site"), step("Natter answers", "Hours and a price"), step("Book", "An inquiry is booked"), step("Passed to you", "Waiting on your yes", "Booked")] },
      { id: "mend", name: "Mend", role: "Support inbox", line: "Drafts replies to complaints, changes and refunds, and holds them for your yes.", loop: [step("Complaint", "A customer is unhappy"), step("Draft", "A careful reply"), step("Your yes", "Nothing is sent yet"), step("Ready", "Waiting to send", "Draft ready")] },
      { id: "follow", name: "Follow", role: "Aftercare", line: "Sends aftercare check-ins and rebooking reminders after a job is done.", loop: [step("Job done", "A week has passed"), step("Check-in", "How did it go?"), step("Rebook", "A reminder drafted"), step("Ready", "Waiting on your yes", "Checked in")] },
    ],
  },
  {
    id: "sales",
    name: "Sales Team",
    lead: "max",
    who: "Max",
    title: "Sales Manager",
    pitch: "Quotes out fast, chased until they land.",
    fn: "win",
    setup: 0,
    monthly: 279,
    checkout: "https://forgottentowns.gumroad.com/l/vora-sales-team",
    loop: [
      step("Visit notes", "Notes and photos from the job"),
      step("Priced quote", "Built from your rate card"),
      step("You approve", "Nothing goes out yet"),
      step("3 days later", "Chased, then Accepted", "Accepted"),
    ],
    bots: [
      { id: "tally", name: "Tally", role: "Inquiries and pipeline", line: "Logs every inquiry, shows where each one stands, and chases quotes that have gone quiet.", loop: [step("Inquiry", "Logged on the pipeline"), step("Quiet", "No reply for 3 days"), step("Chase", "A short follow-up drafted"), step("Moved", "Now Accepted", "Accepted")] },
      { id: "quill", name: "Quill", role: "Quote Desk", line: "Turns site-visit notes and photos into a priced quote from your rate card, ready to approve.", loop: [step("Notes", "Site visit and photos"), step("Rate card", "Prices filled in"), step("Draft quote", "Waiting on your yes"), step("Approved", "Ready to send", "Quote ready")] },
      { id: "nudge", name: "Nudge", role: "Win-back", line: "Finds past customers due a service or a repeat job and drafts a friendly time-again message.", loop: [step("Past job", "Service due again"), step("Draft", "Time for a service?"), step("Your yes", "You approve the note"), step("Ready", "Waiting to send", "Draft ready")] },
      { id: "ring", name: "Ring", role: "Outbound calls", line: "Calls back warm leads and booked-in follow-ups from a script you've approved.", loop: [step("Warm lead", "Asked for a call back"), step("Script", "The one you approved"), step("Callback", "Ring places the call"), step("Noted", "Outcome on the lead", "Called")] },
    ],
  },
  {
    id: "accounts",
    name: "Accounting",
    lead: "penny",
    who: "Penny",
    title: "Accounts Manager",
    pitch: "Invoices out, money in, books tidy.",
    fn: "paid",
    setup: 0,
    monthly: 229,
    checkout: "https://forgottentowns.gumroad.com/l/vora-accounting",
    loop: [
      step("30 days overdue", "Invoice still open"),
      step("Reminder", "A polite note, for your yes"),
      step("Pay-now", "The customer taps the link"),
      step("Paid $640", "Marked paid", "Paid $640"),
    ],
    bots: [
      { id: "bolt", name: "Bolt", role: "Invoice chaser", line: "Sends invoices on completion, then polite reminders at 7, 14 and 30 days overdue.", loop: [step("Overdue", "30 days past terms"), step("Reminder", "Polite, waiting on you"), step("Sent", "You said yes"), step("Paid", "The invoice clears", "Paid")] },
      { id: "coin", name: "Coin", role: "Payments", line: "Adds pay-now links, takes deposits, turns an accepted quote into an invoice, and sends receipts.", loop: [step("Quote accepted", "Ready to invoice"), step("Deposit", "Pay-now link drafted"), step("Receipt", "Held for your yes"), step("Paid", "Receipt ready", "Link ready")] },
      { id: "ledger", name: "Ledger", role: "Books tidy", line: "Matches payments to invoices, files receipts, and has a clean export ready for Xero or QuickBooks at month end.", loop: [step("Payment in", "Matched to the invoice"), step("Receipt", "Filed against the job"), step("Month end", "Export lined up"), step("Ready", "Ready for Xero", "Ready for Xero")] },
    ],
  },
  {
    id: "cleaner",
    name: "The Cleaner",
    lead: "suds",
    who: "Suds",
    title: "Head of Housekeeping",
    pitch: "A clean inbox, tidy files and one contact list, every week.",
    fn: "tidy",
    setup: 0,
    monthly: 179,
    checkout: "https://forgottentowns.gumroad.com/l/vora-the-cleaner",
    loop: [
      step("Inbox", "A cluttered pile"),
      step("Sorted", "Now, Later and Done"),
      step("Swept", "Junk goes out"),
      step("Clear", "Inbox clear · 1 waiting on you", "Inbox clear · 1 waiting on you"),
    ],
    bots: [
      { id: "sort", name: "Sort", role: "Inbox Manager", line: "Splits email, WhatsApp and SMS into Now, Later and Done, and drafts replies.", loop: [step("Pile", "Email, WhatsApp, SMS"), step("Now", "Needs you today"), step("Later", "Can wait"), step("Done", "Replies drafted", "Sorted")] },
      { id: "sweep", name: "Sweep", role: "Spam and unsubscribes", line: "Bins junk and phishing, unsubscribes you from newsletters you never read, and archives old threads.", loop: [step("Junk", "Newsletters and phishing"), step("Bin", "Junk set aside"), step("Unsubscribe", "Drafted for your yes"), step("Clear", "Old threads archived", "Swept")] },
      { id: "pair", name: "Pair", role: "Contacts", line: "Merges duplicate customers, fixes phone numbers and postcodes, and keeps one clean list.", loop: [step("Two records", "Mrs Khan, twice"), step("Match", "Same phone and street"), step("Merge", "One clean contact"), step("One list", "Phone, email, job app", "Merged")] },
      { id: "fold", name: "Fold", role: "Files and documents", line: "Names and files photos, certificates, receipts and quotes into tidy folders per job, and flags anything missing.", loop: [step("Photos", "Loose on the job"), step("Named", "Job and date"), step("Folder", "Filed with the quote"), step("Flag", "Certificate still missing", "Filed")] },
    ],
  },
  {
    id: "ops",
    name: "Operations",
    lead: "otto",
    who: "Otto",
    title: "Operations Manager",
    pitch: "The right person, at the right job, with the right parts.",
    fn: "team",
    setup: 0,
    monthly: 239,
    checkout: "https://forgottentowns.gumroad.com/l/vora-operations",
    loop: [
      step("Saturday", "A cell turns red"),
      step("Off sick", "Cover is needed"),
      step("Cover offered", "A draft message"),
      step("Covered", "The cell turns green", "Covered"),
    ],
    bots: [
      { id: "shift", name: "Shift", role: "Staff Rota", line: "Keeps the week's rota, matches it to booked jobs, and drafts a cover message when someone calls in sick.", loop: [step("Rota", "The week, against the jobs"), step("Sick", "Saturday turns red"), step("Cover", "A message drafted"), step("Green", "Someone is on it", "Covered")] },
      { id: "route", name: "Route", role: "Day planner and job sheets", line: "Plans the day's running order and sends each person their jobs, addresses and notes.", loop: [step("Jobs", "Today's list"), step("Order", "A sensible running order"), step("Sheets", "Address and notes"), step("Sent", "Waiting on your yes", "Day planned")] },
      { id: "crate", name: "Crate", role: "Stock and suppliers", line: "Tracks van and shop stock and drafts the supplier order before you run out.", loop: [step("Low stock", "The van is short"), step("Order", "A supplier draft"), step("Your yes", "Nothing is ordered yet"), step("Ready", "Draft order", "Draft order")] },
    ],
  },
  {
    id: "marketing",
    name: "Marketing",
    lead: "skye",
    who: "Skye",
    title: "Marketing Lead",
    pitch: "Stay busy in the quiet months without writing a post yourself.",
    fn: "look",
    setup: 0,
    monthly: 219,
    checkout: "https://forgottentowns.gumroad.com/l/vora-marketing",
    loop: [
      step("Photos", "Before and after"),
      step("Draft post", "Written for you"),
      step("You approve", "Nothing is posted yet"),
      step("Scheduled", "Queued for the week", "Scheduled"),
    ],
    bots: [
      { id: "spark", name: "Spark", role: "Social", line: "Drafts the week's posts for approval.", loop: [step("This week", "Jobs worth showing"), step("Drafts", "A short set of posts"), step("Your yes", "Held for approval"), step("Week", "Ready to schedule", "Drafts ready")] },
      { id: "buzz", name: "Buzz", role: "Offers and reminders", line: "Seasonal emails and texts, like boiler service before winter or spring deep-clean slots.", loop: [step("Season", "Winter is coming"), step("Offer", "Boiler service before winter"), step("List", "Past customers due"), step("Draft", "Waiting on your yes", "Draft ready")] },
      { id: "snap", name: "Snap", role: "Job photos", line: "Turns before-and-after photos into posts and a website gallery, with the customer's OK.", loop: [step("Photos", "Before and after"), step("Post", "A gallery draft"), step("Customer OK", "Asked before it goes up"), step("Gallery", "Ready for the site", "Gallery ready")] },
    ],
  },
  {
    id: "reputation",
    name: "Reputation",
    lead: "ruby",
    who: "Ruby",
    title: "Reputation Manager",
    pitch: "More five-star reviews and a Google profile that's always right.",
    fn: "look",
    setup: 0,
    monthly: 199,
    checkout: "https://forgottentowns.gumroad.com/l/vora-reputation",
    loop: [
      step("Job done", "The work is finished"),
      step("Request", "A review ask, for your yes"),
      step("5 stars", "A review lands"),
      step("Reply drafted", "A bad one would come to you first", "Reply drafted"),
    ],
    bots: [
      { id: "star", name: "Star", role: "Review Replies", line: "Asks for a Google review after each finished job and drafts replies to new reviews. A bad review goes to you first.", loop: [step("Job done", "Time to ask"), step("Request", "A short review ask"), step("5 stars", "A review arrives"), step("Reply", "Drafted for your yes", "Reply drafted")] },
      { id: "pin", name: "Pin", role: "Listings Watch", line: "Checks Google, Bing and Apple for a wrong phone number, address or opening hours, and drafts the fix.", loop: [step("Google", "Hours look wrong"), step("Red", "Hours wrong on Google"), step("Fix", "The right hours drafted"), step("Green", "Ready for you to confirm", "Fix drafted")] },
    ],
  },
  {
    id: "compliance",
    name: "Compliance",
    lead: "cass",
    who: "Cass",
    title: "Compliance Officer",
    pitch: "Certificates, renewals and job sheets, never left to the last minute.",
    fn: "tidy",
    setup: 0,
    monthly: 189,
    checkout: "https://forgottentowns.gumroad.com/l/vora-compliance",
    loop: [
      step("Timeline", "Insurance renews in 30 days"),
      step("Reminder", "A note, 30 days ahead"),
      step("Renewed", "You mark it done"),
      step("Ticked", "Nothing left to the last minute", "Renewed"),
    ],
    bots: [
      { id: "badge", name: "Badge", role: "Certificates and renewals", line: "Tracks Gas Safe, NICEIC or NAPIT, insurance, van MOT, CSCS and PAT, and reminds you 30 days ahead.", loop: [step("Dates", "Insurance, MOT, cards"), step("30 days", "Insurance renews in 30 days"), step("Reminder", "Drafted for you"), step("Renewed", "Ticked off", "Renewed")] },
      { id: "jot", name: "Jot", role: "Job sheets and customer certs", line: "Drafts job sheets and certificate paperwork from your notes, and reminds landlord customers when their annual check is due.", loop: [step("Notes", "From the job"), step("Job sheet", "Drafted for your yes"), step("Landlord", "Annual check due"), step("Repeat", "A reminder ready", "Sheet drafted")] },
    ],
  },
];

export const ALLIN = {
  id: "allin",
  name: "All-In: The Whole Crew",
  lead: "muddy",
who: "The Whole Crew",
  title: "",
  pitch: "The whole business in one plan. All 9 packages, 27 bots.",
  setup: 1295,
  monthly: 549,
  wasMonthly: 2061,
  saveMonthly: 1512,
  checkout: {
    setup: "https://forgottentowns.gumroad.com/l/vora-whole-crew-setup",
    // Monthly membership ($549/mo) is not live yet. Gumroad's daily cap lifts after 1:35 PM SAST.
    // One-line edit when vora-whole-crew-monthly exists: replace null with the URL string.
    monthly: null, // "https://forgottentowns.gumroad.com/l/vora-whole-crew-monthly"
  },
  loop: [
    step("Front Desk", "Rosie lights up"),
    step("Customer Care", "Muddy lights up"),
    step("Sales", "Max lights up"),
    step("Accounts", "Penny lights up"),
    step("The Cleaner", "Suds lights up"),
    step("Operations", "Otto lights up"),
    step("Marketing", "Skye lights up"),
    step("Reputation", "Ruby lights up"),
    step("Compliance", "Cass lights up"),
    step("Customer care", "Muddy lights up", "Whole team"),
  ],
};

export function usd(amount) {
  return "$" + amount.toLocaleString("en-US");
}

export function byId(id) {
  if (id === "allin") return ALLIN;
  return PACKAGES.find((item) => item.id === id) || null;
}
