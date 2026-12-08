import { carePlans } from "@/data/care";
import { redesignPackages } from "@/data/redesign";

/**
 * Practical guides that answer the questions people search before they buy a redesign or a care plan.
 * Keep them useful on their own: no invented statistics, and say so when someone doesn't need to buy anything.
 */

export type GuideBlock =
  | { p: string }
  | { list: string[] }
  | { checklist: string[] }
  | { table: { head: string[]; rows: string[][] } };

export type Guide = {
  slug: string;
  /** On-page headline. */
  title: string;
  /** Short name for cards and links. */
  short: string;
  metaTitle: string;
  description: string;
  updated: string;
  intro: string;
  sections: { id: string; heading: string; blocks: GuideBlock[] }[];
  /** Which service the guide leads to. */
  service: "redesign" | "care";
};

const first = (s: string) => s.replace(/\.$/, "");

export const guides: Guide[] = [
  {
    slug: "website-redesign-checklist",
    title: "Website redesign checklist: how to keep your Google rankings",
    short: "Website redesign checklist",
    metaTitle: "Website Redesign Checklist: Keep Your Rankings | BisoDesign",
    description:
      "A plain-English website redesign checklist for UK businesses: what to do before, during and after launch so you don't lose your Google rankings or your enquiries.",
    updated: "2026-12-08",
    service: "redesign",
    intro:
      "When a redesign loses traffic, the new look is rarely to blame. Pages moved, disappeared or changed subject, and nobody told Google. This is the list to work through, in order. Tick things off as you go.",
    sections: [
      {
        id: "before",
        heading: "Before you start",
        blocks: [
          {
            checklist: [
              "Write down the one thing the new site must do better: more calls, more bookings, or fewer time-wasters.",
              "In Google Search Console, export the pages and searches that brought visitors over the last 12 months. These are the pages to protect.",
              "List every address on the current site. Start from your sitemap and add any page that other websites link to.",
              "Save a copy of all your text and photos. They're hard to recover once the old site is switched off.",
              "Check who owns the domain name, hosting and email. The domain should be registered in your name, not your designer's.",
            ],
          },
        ],
      },
      {
        id: "building",
        heading: "While it's being built",
        blocks: [
          {
            checklist: [
              "Keep the new site on a private address that Google is told not to list, so two copies don't compete.",
              "Keep the subject of any page that already ranks. Improve the wording, but don't fold three strong pages into one vague one.",
              "Keep page addresses the same where you can. Where you can't, decide now which new page replaces each old one.",
              "Write a proper title and description for every page, saying what you do and where.",
              "Try it on a real phone, on mobile data, outdoors. That's how most people will meet it.",
              "Put your phone number and an enquiry button within thumb's reach on every page.",
            ],
          },
        ],
      },
      {
        id: "launch",
        heading: "On launch day",
        blocks: [
          { p: "Most of the damage happens here, usually because one of these was forgotten." },
          {
            checklist: [
              "Remove the “don't list this site” setting. Leaving it on is the costliest mistake on this page.",
              "Turn on a permanent (301) redirect from every old address to its closest new page. Don't send them all to the homepage, because Google treats that as if the pages had vanished.",
              "Send a test enquiry through every form and make sure it arrives.",
              "Check your email still works. Careless domain changes are how businesses lose email for a day.",
              "Check the padlock shows, and that your address works with and without the www.",
              "Submit the new sitemap in Search Console and ask Google to index your most important pages.",
            ],
          },
        ],
      },
      {
        id: "after",
        heading: "In the first month",
        blocks: [
          {
            checklist: [
              "Once a week, look in Search Console for pages marked “Not found” and redirect them.",
              "Expect some movement. Positions often go up and down for a few weeks while Google re-reads the site.",
              "Update your links on Google Business Profile, social media and directories.",
              "Leave the redirects running for at least a year, and for good if you can.",
            ],
          },
        ],
      },
      {
        id: "dont",
        heading: "When not to redesign",
        blocks: [
          {
            p: "If your site is quick, works on phones and brings in enquiries, and you're simply tired of looking at it, leave it alone. Better photos, more reviews and one new page about your best service will do more for you.",
          },
        ],
      },
    ],
  },
  {
    slug: "website-redesign-cost",
    title: "How much does a website redesign cost in the UK?",
    short: "Website redesign cost",
    metaTitle: "Website Redesign Cost UK: What You Pay For | BisoDesign",
    description:
      "What a website redesign costs in the UK, what pushes the price up or down, the costs people forget, and the questions to ask before you pay anyone.",
    updated: "2026-12-08",
    service: "redesign",
    intro: `My own redesigns start at ${redesignPackages.map((p) => p.price).join(", ").replace(/, (\S+)$/, " or $1")}, depending on size. Elsewhere you'll see anything from a few hundred pounds to tens of thousands, because “redesign” covers very different jobs. Here's how to tell what you're being quoted for.`,
    sections: [
      {
        id: "prices",
        heading: "What I charge",
        blocks: [
          { table: { head: ["Package", "From", "Best for"], rows: redesignPackages.map((p) => [p.name, p.price, first(p.tagline)]) } },
          { p: "You get the exact total in writing before any work starts." },
        ],
      },
      {
        id: "drives",
        heading: "What moves the price",
        blocks: [
          {
            list: [
              "The number of pages. Not the total, but how many need a different layout. Ten town pages built to one pattern cost far less than ten one-offs.",
              "Who writes the words. Rewriting your text properly takes as long as designing the page it goes on.",
              "What the site has to do. Booking, payments, customer logins and calculators each add work.",
              "How much is being moved. Bringing across five pages is simple. Bringing across a shop with 400 products isn't.",
              "Who does it. An agency spreads several salaries across your project. With a freelancer you pay for one person, but check they'll still answer next year.",
            ],
          },
        ],
      },
      {
        id: "forgotten",
        heading: "Costs people forget",
        blocks: [
          {
            list: [
              "Monthly platform fees. Builders such as Wix and Squarespace charge for as long as you stay. Over five years that can cost more than the design did.",
              "Your domain name and email, which are usually billed separately.",
              "Photography. Real photos of your work beat stock pictures, and a decent phone in good light is often enough.",
              "Looking after it. Someone has to do updates, backups and changes, whether that's you or a care plan.",
            ],
          },
        ],
      },
      {
        id: "save",
        heading: "How to pay less without ending up with less",
        blocks: [
          {
            list: [
              "Start with the five pages that matter: home, your main service, prices, about and contact. Add more once those are earning.",
              "Draft your own words, even badly. Editing is quicker than starting from nothing.",
              "Pick one person to make decisions. Committees are expensive.",
              "Separate must-haves from nice-to-haves before you ask for a price.",
            ],
          },
        ],
      },
      {
        id: "ask",
        heading: "Ask this before you pay anyone",
        blocks: [
          {
            checklist: [
              "Will I own the website and the domain name outright?",
              "What happens to my old pages and my Google rankings?",
              "What isn't included in this price?",
              "What will I pay every month after it's finished?",
              "How many rounds of changes do I get?",
              "If I want to leave, what can I take with me?",
            ],
          },
          { p: "A good designer answers all six without hesitating. That includes me, so please ask." },
        ],
      },
    ],
  },
  {
    slug: "website-maintenance-checklist",
    title: "Website maintenance checklist for small businesses",
    short: "Website maintenance checklist",
    metaTitle: "Website Maintenance Checklist for Small Business | BisoDesign",
    description:
      "What to check on your website every week, month, quarter and year. A simple maintenance checklist for small businesses, with no technical knowledge needed for most of it.",
    updated: "2026-12-08",
    service: "care",
    intro:
      "A website rarely breaks with a bang. The enquiry form quietly stops sending, the prices go out of date, the domain renewal goes to an inbox nobody reads. A short routine catches all of it, and you can do most of this yourself.",
    sections: [
      {
        id: "weekly",
        heading: "Every week: five minutes",
        blocks: [
          {
            checklist: [
              "Open your site on your phone, away from your own Wi-Fi. Does it load, and does it look right?",
              "Check your enquiry inbox, including the spam folder.",
              "Make sure opening hours, offers and notices are still true.",
            ],
          },
        ],
      },
      {
        id: "monthly",
        heading: "Every month: about an hour",
        blocks: [
          {
            checklist: [
              "Send yourself a test enquiry through every form. This is the most important job on the list.",
              "Tap your phone, WhatsApp and email links to check they work.",
              "Make a backup, then install any software and plugin updates, then click around to check nothing broke.",
              "Confirm the backup is stored somewhere other than the website's own server.",
              "Look in Google Search Console for errors, and for new searches you could answer with a page.",
              "Click through your main pages looking for broken links and missing pictures.",
            ],
          },
        ],
      },
      {
        id: "quarterly",
        heading: "Every three months",
        blocks: [
          {
            checklist: [
              "Restore a backup somewhere safe to prove it works. An untested backup is only a hope.",
              "Remove plugins you don't use and logins for people who've left.",
              "Turn on two-step sign-in for your website, domain and email accounts.",
              "Refresh photos, prices and recent work.",
              "Write down what customers keep asking on the phone, and answer it on the site.",
            ],
          },
        ],
      },
      {
        id: "yearly",
        heading: "Every year",
        blocks: [
          {
            checklist: [
              "Check when your domain, hosting and certificate renew, and that the card on file hasn't expired.",
              "Make sure the domain is registered in your name, with an email address you read.",
              "Re-read your privacy policy. Does it still match what you collect?",
              "Update the year in your footer.",
              "Decide honestly whether the site still reflects the business you've become.",
            ],
          },
        ],
      },
      {
        id: "who",
        heading: "Do it yourself, or hand it over?",
        blocks: [
          {
            p: "If your site is simple, you enjoy this sort of thing and you'll really do it, do it yourself. A hand-coded site with no plugins needs far less attention than a WordPress site with thirty of them.",
          },
          {
            p: `If you read that list and felt tired, that's what a care plan is for. Mine start at £${carePlans[0].monthly} a month and cover the technical jobs, plus time each month for the changes you need.`,
          },
        ],
      },
    ],
  },
  {
    slug: "website-maintenance-cost",
    title: "How much does website maintenance cost in the UK?",
    short: "Website maintenance cost",
    metaTitle: "Website Maintenance Cost UK: A Straight Answer | BisoDesign",
    description:
      "What website maintenance costs per month in the UK, what should be included, when you don't need a plan at all, and the warning signs in a maintenance contract.",
    updated: "2026-12-08",
    service: "care",
    intro: `My care plans cost ${carePlans.map((p) => `£${p.monthly}`).join(", ").replace(/, (\S+)$/, " or $1")} a month. Other providers charge less or a great deal more, so the useful question is what you get for it, and whether you need a plan at all.`,
    sections: [
      {
        id: "prices",
        heading: "What I charge",
        blocks: [
          { table: { head: ["Plan", "Per month", "Best for"], rows: carePlans.map((p) => [p.name, `£${p.monthly}`, first(p.tagline)]) } },
          { p: "Plans are monthly. You can change or cancel with 30 days' notice." },
        ],
      },
      {
        id: "drives",
        heading: "What moves the price",
        blocks: [
          {
            list: [
              "How the site was built. WordPress sites with lots of plugins need frequent updates. Hand-coded sites need far fewer.",
              "How often things change. An hour or two of edits a month is the biggest difference between a cheap plan and a dearer one.",
              "How fast you need a reply. Same-day support costs more than “within the week”.",
              "What happens if it breaks. A shop that takes payments overnight needs closer watching than a brochure.",
            ],
          },
        ],
      },
      {
        id: "included",
        heading: "What any plan should include",
        blocks: [
          {
            checklist: [
              "Backups kept somewhere other than the website's own server",
              "Security and software updates",
              "Someone being alerted if the site goes down",
              "Enquiry forms tested regularly",
              "A stated amount of time for changes each month",
              "A short report, so you know what you paid for",
            ],
          },
        ],
      },
      {
        id: "dont",
        heading: "When you don't need a plan",
        blocks: [
          {
            p: "If your site is small, has no plugins, and changes once or twice a year, paying for changes as they come up will usually be cheaper. Put a monthly reminder in your calendar to send yourself a test enquiry, and you've covered the biggest risk.",
          },
        ],
      },
      {
        id: "warning",
        heading: "Warning signs in a contract",
        blocks: [
          {
            list: [
              "The provider owns your domain name. If you fall out, they hold your address and your email.",
              "A long minimum term for something you could cancel monthly elsewhere.",
              "“Unlimited changes” with no explanation of what counts as one.",
              "No mention of where backups are kept, or who can restore them.",
              "You never hear from them until the invoice.",
            ],
          },
        ],
      },
    ],
  },
];

export const getGuide = (slug: string) => guides.find((g) => g.slug === slug);
