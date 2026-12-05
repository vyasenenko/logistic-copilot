export interface FreightGuide {
  slug: string;
  title: string;
  description: string;
  answer: string;
  coverAlt: string;
  sections: ReadonlyArray<{ heading: string; paragraphs: readonly string[] }>;
  sources: ReadonlyArray<{ label: string; href: string }>;
}

export const guideCover = {
  width: 1200,
  height: 675,
  path: (slug: string) => `/guides/covers/${slug}.jpg`,
};

/** All entries in this collection are public. */
export const guides: readonly FreightGuide[] = [
  {
    slug: "bill-of-lading-vs-proof-of-delivery",
    coverAlt: "Two freight forms side by side, one with a signature.",
    title: "What is a bill of lading, and how is it different from POD?",
    description: "Learn when to use a bill of lading and proof of delivery, which fields to check, and how to record freight exceptions.",
    answer: "A bill of lading (BOL) records the shipment handed to the carrier and describes what is being transported. Proof of delivery (POD) records what the consignee received. A signed delivery copy of the BOL can serve as the POD when it captures the delivery details.",
    sections: [
      {
        heading: "What should I check on the BOL before the truck leaves?",
        paragraphs: [
          "Match the shipper, consignee, pickup and delivery addresses, shipment reference, piece count and freight description against the booked load. Check the weight, handling instructions and any special requirements before the truck leaves.",
          "Keep the signed pickup copy with the shipment. If the count or visible condition differs at tender, record the discrepancy while both sides can verify it."
        ],
      },
      {
        heading: "Can a signed BOL serve as proof of delivery?",
        paragraphs: [
          "Yes, when the receiver signs the delivery copy and it meets the document requirements for the load. Check who received the freight, when it arrived, and whether the receiver recorded any shortages or damage. Save a legible copy with the shipment.",
          "A signed receipt with an exception still documents delivery. Follow your claim and billing workflow for the discrepancy before treating the shipment as clean."
        ],
      },
      {
        heading: "What if the receiver counts fewer pallets than the BOL lists?",
        paragraphs: [
          "The pickup BOL lists 26 pallets. The receiver counts 25 and notes the shortage on the delivery receipt before signing. Keep both records, report the exception to the carrier and customer, and reconcile the count before closing the shipment."
        ],
      },
    ],
    sources: [
      {
        label: "NMFTA: Everything You Need to Know about a Bill of Lading",
        href: "https://nmfta.org/news/everything-you-need-to-know-about-a-bill-of-lading/"
      },
      {
        label: "NMFTA freight abbreviations and POD definition",
        href: "https://nmfta.org/resource/freight-abbreviations/"
      },
    ],
  },
  {
    slug: "freight-detention",
    coverAlt: "A truck waits at a loading dock beneath a clock.",
    title: "What is freight detention and how do you document it?",
    description: "Understand freight detention, which timestamps to keep, and how to document a request for waiting time at pickup or delivery.",
    answer: "Freight detention is an accessorial charge for qualifying time a truck waits beyond the free time agreed for a pickup or delivery. The applicable agreement or tariff determines when the clock starts, what time qualifies and which records are required.",
    sections: [
      {
        heading: "When does the detention clock start?",
        paragraphs: [
          "Use the start event in your rate confirmation, agreement, or tariff. It may be tied to the appointment or a qualifying check-in. Before dispatch, confirm free time, the billing increment, when to notify the broker, and the submission deadline."
        ],
      },
      {
        heading: "What evidence should I send with a detention request?",
        paragraphs: [
          "Record the appointment, gate check-in, dock assignment and release times with the local time zone. Note what caused the delay, when dispatch notified the broker or customer, and who approved any exception. Keep documents that substantiate those timestamps, such as a signed BOL or delivery receipt, gate log or appointment record.",
          "Submit the load number, facility, timing breakdown and supporting documents together. Flag any missing or conflicting timestamps so the reviewer can resolve them before billing."
        ],
      },
      {
        heading: "How much waiting time counts if I check in at 9:00 and leave at 12:15?",
        paragraphs: [
          "Suppose the agreement grants two hours free from an on-time 9:00 a.m. check-in, and the facility releases the truck at 12:15 p.m. That leaves 75 minutes after free time. Apply the agreed billing increment and submit the records required by the agreement."
        ],
      },
    ],
    sources: [
      {
        label: "Amazon Freight: accessorial charges and detention",
        href: "https://freight.amazon.com/newsroom/2024-freight-terms-know-part2"
      },
    ],
  },
  {
    slug: "track-ltl-freight-pro-number",
    coverAlt: "A barcode label on a pallet in front of a row of loading bays.",
    title: "How do you track LTL freight by PRO number?",
    description: "Find your LTL shipment’s PRO number, check carrier milestones and an estimated delivery date, and know when to request an update.",
    answer: "Enter the carrier’s PRO number in its LTL tracking portal. Check the last confirmed milestone, its timestamp and the estimated delivery date. If the number returns no result or the last update is stale, ask the carrier or broker to confirm the shipment reference and latest scan.",
    sections: [
      {
        heading: "Where do I find the PRO number, and what if I only have the BOL?",
        paragraphs: [
          "Look on the carrier’s freight bill, barcode label or pickup confirmation, or ask the person who booked the load. The carrier may support a BOL, purchase order or pickup number as a fallback. Check its search options because supported identifiers vary."
        ],
      },
      {
        heading: "What does the tracking status tell me about the ETA?",
        paragraphs: [
          "Start with the last completed event, such as pickup, a terminal scan, out for delivery or delivered. Compare the event time with the delivery estimate and your appointment. If there is a gap, ask whether the freight is still at the last known terminal and when the next update is expected."
        ],
      },
      {
        heading: "What should I tell the customer if tracking hasn’t updated since pickup?",
        paragraphs: [
          "A customer asks about a delivery due tomorrow, but the portal still shows yesterday’s pickup scan. Send the carrier the PRO number, last scan time and destination. Ask for the latest confirmed milestone, revised ETA and next update time. Tell the customer what has been verified and when you will follow up."
        ],
      },
    ],
    sources: [
      {
        label: "XPO: How to track LTL shipments",
        href: "https://www.xpo.com/help-center/shipment-tracking-and-reporting/how-track-ltl-shipment/"
      },
      {
        label: "Estes freight tracking frequently asked questions",
        href: "https://www.estes-express.com/resources/frequently-asked-questions"
      },
    ],
  },
  {
    slug: "truck-ordered-not-used-tonu",
    coverAlt: "An empty flatbed truck pulls away from an unused loading bay.",
    title: "What is TONU in trucking, and when can you request it?",
    description: "What to check when a booked truck won’t be used, including cancellation timing, the rate confirmation, and the evidence to send.",
    answer: "TONU stands for Truck Ordered Not Used. It is a charge you may request when a truck is booked for a load that is then canceled or never tendered. Check the agreed terms and document where the truck was when the cancellation arrived.",
    sections: [
      {
        heading: "Can I request TONU if the broker cancels before I reach pickup?",
        paragraphs: [
          "You can ask the broker to review it. Check whether your terms make payment depend on dispatch, arrival, a notice window, or another event. Send the broker the load number, booking confirmation, cancellation time, and the truck’s status when you got the notice.",
        ],
      },
      {
        heading: "Can I request detention too if I waited before the load was canceled?",
        paragraphs: [
          "Check the detention and cancellation terms together. The same load can involve waiting and a cancellation, but the agreement governs which charges apply and whether both can be submitted. Give the broker the arrival, release, and cancellation times and ask them to confirm the approved charges in writing.",
        ],
      },
      {
        heading: "What should I send if dispatch is already on the way?",
        paragraphs: [
          "Say the truck left at 7:15 a.m. and the broker canceled at 7:45 a.m. before it reached pickup. Save the cancellation message and dispatch record. Send both with the rate confirmation and ask for approval and billing instructions before submitting the charge.",
        ],
      },
    ],
    sources: [
      { label: "NMFTA freight abbreviations and TONU definition", href: "https://nmfta.org/resource/freight-abbreviations/" },
      { label: "r/FreightBrokers discussion about when TONU starts", href: "https://www.reddit.com/r/FreightBrokers/comments/1imvn0d" },
      { label: "r/FreightBrokers discussion about detention and TONU", href: "https://www.reddit.com/r/FreightBrokers/comments/1lm0mta" },
    ],
  },
  {
    slug: "freight-invoice-missing-paperwork",
    coverAlt: "An orange paper clip holds a stack of freight paperwork with a blank top sheet.",
    title: "What paperwork do you need to get a freight invoice processed?",
    description: "What to submit after delivery and how to resolve a missing invoice, unsigned POD, or an incomplete factoring submission.",
    answer: "Start with the recipient’s billing instructions. A freight invoice and a legible, signed delivery record are common requirements. Match the load reference and approved charges, include any required receipts, and submit the package through the designated channel.",
    sections: [
      {
        heading: "Does the signed POD count as the carrier invoice?",
        paragraphs: [
          "A POD confirms delivery. An invoice states the charges and identifies the billing parties and load. If the recipient requests both, send both. Check whether they also need a signed delivery document for each stop, a rate confirmation, or receipts for approved extra charges.",
        ],
      },
      {
        heading: "What if the carrier sent the POD but forgot the invoice?",
        paragraphs: [
          "Reply with the load reference, identify the missing invoice by name, and tell the carrier where to send it. Record what you already received and keep the billing item open until accounts payable confirms the package is complete. If a factor is involved, verify who is responsible for submitting the invoice and whether it was accepted.",
        ],
      },
      {
        heading: "Why is payment still pending after the documents were uploaded?",
        paragraphs: [
          "Ask whether the upload was received, matched to the right load, and approved. For example, if the portal shows a package with a missing receiver signature, get a legible signed copy, attach it to the existing submission if possible, and ask accounts payable to confirm the corrected package and applicable payment timeline.",
        ],
      },
    ],
    sources: [
      { label: "C.H. Robinson carrier paperwork requirements", href: "https://www.chrobinson.com/en-us/carriers/carrier-support/support-required-paperwork/" },
      { label: "RXO carrier payment and document submission", href: "https://rxo.com/carriers/carrier-payment-options/" },
      { label: "r/FreightBrokers discussion about a missing carrier invoice", href: "https://www.reddit.com/r/FreightBrokers/comments/yh3d7x" },
      { label: "r/FreightBrokers discussion about paperwork submitted through a factor", href: "https://www.reddit.com/r/FreightBrokers/comments/1jiuoru" },
    ],
  },
  {
    slug: "verify-freight-carrier-before-booking",
    coverAlt: "A dispatcher holds a checklist in front of a truck at a yard gate.",
    title: "How do you verify a new freight carrier before booking?",
    description: "How to check carrier identity and authority, confirm insurance independently, and record your checks before sending the rate confirmation.",
    answer: "Verify the carrier’s identity, operating authority, and coverage through independent sources before dispatch. Confirm who is authorized to accept the load using a known company contact, then save the date, evidence, and decision with the carrier or load record.",
    sections: [
      {
        heading: "Is a matching MC number enough to send the rate confirmation?",
        paragraphs: [
          "A matching number identifies a company record. Confirm that the person accepting your load represents that company. Cross-check the legal name and identifiers with FMCSA records, check the authority applicable to your load, and contact the carrier through an independently verified company number.",
        ],
      },
      {
        heading: "How do I check an emailed certificate of insurance?",
        paragraphs: [
          "Contact the issuing agent or insurer using independently verified contact details. Ask them to confirm current coverage and the policy details your load requires, including effective dates and any relevant exclusions. Escalate discrepancies through your onboarding process before sharing pickup instructions.",
        ],
      },
      {
        heading: "Where should I keep the carrier vetting record?",
        paragraphs: [
          "Store the decision in the carrier record or TMS, link it to the load, and capture who checked what and when. If the dispatcher’s callback number differs from your verified record, document the discrepancy and the independent callback. Resume booking after the mismatch has been resolved under your team’s policy.",
        ],
      },
    ],
    sources: [
      { label: "FMCSA guidance on broker and carrier identity theft", href: "https://www.fmcsa.dot.gov/mission/help/broker-and-carrier-fraud-and-identity-theft" },
      { label: "Ask FMCSA about operating authority and insurance lookup", href: "https://www.fmcsa.dot.gov/registration/ask-fmcsa?topic=23021" },
      { label: "r/FreightBrokers discussion about verifying unknown carriers", href: "https://www.reddit.com/r/FreightBrokers/comments/1t5l362/independent_brokers_how_do_you_actually_verify/" },
      { label: "r/FreightBrokers discussion about documenting carrier vetting", href: "https://www.reddit.com/r/FreightBrokers/comments/1u7evfc/for_small_brokers_how_do_you_document_carrier/" },
    ],
  },
  {
    slug: "logistics-automation-for-freight-brokers",
    coverAlt: "An envelope, a freight form, and an orange routing marker on a dispatch desk.",
    title: "What is logistics automation, and where should freight brokers start?",
    description: "See what freight brokers can automate in Outlook, from quote intake to shipment updates, and which actions still need approval.",
    answer: "Logistics automation uses software to handle repeatable work such as capturing quote requests, matching carrier replies to loads, and preparing shipment updates. If your team works from email, start by turning incoming rate requests into draft load records an operator can check.",
    sections: [
      {
        heading: "What should I automate first if my team still quotes from Outlook?",
        paragraphs: [
          "Start with quote intake for one mailbox and one common load type. Extract the origin, destination, pickup date, equipment, and shipment reference into a draft. Keep the original email attached so a dispatcher can verify the fields. If the pickup date is missing or the email and attachment disagree, send the draft to review with the specific issue.",
          "For example, a shipper asks for a dry van from Dallas to Chicago but says only “ready Friday.” If the pickup date is unclear, prepare a clarification for the operator and hold outreach until the date is confirmed.",
        ],
      },
      {
        heading: "Can I automate check calls and customer ETA updates?",
        paragraphs: [
          "Start by collecting updates and drafting replies. Match each update to the correct load, then compare the carrier’s message with the last confirmed milestone and the delivery appointment. Include the timestamp and source in the draft. If tracking is stale or a new message contradicts the TMS, ask an operator to resolve it before sending an ETA.",
        ],
      },
      {
        heading: "Do I need to replace my TMS to automate freight workflows?",
        paragraphs: [
          "You can keep your TMS as the system of record. Connect the mailbox to capture requests and map approved load and status fields to your TMS. Microsoft Graph supports notifications for Outlook messages. The TMS write path depends on the connector and the fields your system accepts.",
        ],
      },
      {
        heading: "Which actions should stay with an operator?",
        paragraphs: [
          "Keep approval for quoting with incomplete data, changing a booked load, awarding freight to an unverified carrier, and sending delivery promises when updates conflict. Give the reviewer the original message, the extracted fields, and the proposed action. Record the decision so a retry can recognize work already completed.",
        ],
      },
      {
        heading: "Can I start with free logistics automation software?",
        paragraphs: [
          "Yes. You can download Logistic Copilot and run it on infrastructure you manage without paying a software license fee. Budget for hosting and any AI, mailbox, or TMS services you use. Start with one inbox and measure how much time quote intake saves before expanding the rollout.",
        ],
      },
      {
        heading: "How do I tell whether automation is saving time?",
        paragraphs: [
          "Measure one workflow before and after the pilot. For quote intake, track time from request to usable draft, the share of drafts that need field corrections, and the number of duplicate records. For tracking, track manual check calls and missed or incorrect updates. Expand the pilot when the time saved isn’t offset by extra review or customer corrections.",
        ],
      },
    ],
    sources: [
      { label: "Microsoft Graph notifications for Outlook messages", href: "https://learn.microsoft.com/en-us/graph/outlook-change-notifications-overview" },
      { label: "r/FreightBrokers discussion about email automation and check calls", href: "https://www.reddit.com/r/FreightBrokers/comments/1igl5s6/does_anyone_use_email_automation_tools/" },
      { label: "r/freightforwarding discussion about automating tracking, documents, and quoting", href: "https://www.reddit.com/r/freightforwarding/comments/1lk0o0l/what_parts_of_your_job_are_automated_what_still/" },
    ],
  },
  {
    slug: "what-is-logistic-copilot-for-freight-brokers",
    coverAlt: "A dispatch sheet in front of a window looking out onto a freight yard.",
    title: "What is Logistic Copilot for freight brokers?",
    description: "Follow a freight request from Outlook to quote, booking, and shipment updates to see what Logistic Copilot can automate and what your team reviews.",
    answer: "Logistic Copilot is an Outlook-first workspace that helps freight brokers turn emails into trackable loads. It extracts shipment details, matches carrier bids to the right load, prepares customer quotes, and brings documents and status updates into the same record so your team can act on exceptions.",
    sections: [
      {
        heading: "What happens when a customer emails me for a quote?",
        paragraphs: [
          "Suppose a customer needs a dry van from Dallas to Chicago for 26 pallets and writes “ready Friday.” Logistic Copilot extracts the lane, equipment, pallet count, and pickup details into a load record linked to the email. If the pickup date or time is unclear, the workflow can ask for clarification or route the request to an operator.",
          "Once the shipment details are complete, the workflow can contact configured carriers and limit the customer information it shares. Incoming bids are matched to the load so you can compare offers alongside the original request.",
        ],
      },
      {
        heading: "Can it prepare a customer quote and hand off a booking?",
        paragraphs: [
          "The workflow can evaluate carrier bids, apply your margin rules, and prepare a customer quote. Your automation policy controls when a quote can be sent and when it needs review. When the customer confirms, a configured TMS connector can receive the booking after the required checks pass.",
          "Start with a sandbox load when connecting a TMS. Verify that shipment references, stops, dates, and status values map correctly before enabling live writes.",
        ],
      },
      {
        heading: "How does it help after the load is booked?",
        paragraphs: [
          "The shipment record brings together carrier replies, workflow events, and documents such as rate confirmations, bills of lading, and proof of delivery. The team can review extracted fields and flag conflicts before using them for downstream work.",
          "When a customer asks for an ETA, a configured status workflow can look up the latest TMS update and prepare a reply. Ambiguous updates can go to the operator queue with the associated load and message.",
        ],
      },
      {
        heading: "What decisions should my team keep?",
        paragraphs: [
          "Keep an operator involved when shipment details are missing, the sender or carrier identity is unclear, or a new message conflicts with a booked appointment. For example, if a carrier emails a new ETA that contradicts the TMS, verify the current ETA before promising a delivery window to the customer.",
        ],
      },
      {
        heading: "What should I automate first?",
        paragraphs: [
          "Start with one Outlook mailbox and one common load type. Let the workflow capture quote requests while dispatchers compare the extracted fields with the original emails. Track time to a usable draft and which fields need correction. Once intake is reliable, add bid matching and quote preparation, then test booking and status updates with your TMS connector.",
        ],
      },
    ],
    sources: [
      { label: "Logistic Copilot product overview", href: "/" },
      { label: "Freight brokerage automation guide", href: "/guides/logistics-automation-for-freight-brokers" },
    ],
  },
];
