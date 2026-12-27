import type { Question } from '@/components/PublicSite';
export const GROUPS: { title: string; items: Question[] }[] = [
    { title: 'Starting', items: [
        { q: 'What does the portal cost?', a: 'We tell you before you start. Call us or send a message with your town and how many tests you do in a day. No card is asked for when you open an account.' },
        { q: 'What do I need to open an account?', a: 'Your mobile number, your name and the name of your laboratory. Patients find you after we have approved the account.' },
        { q: 'Do I have to install something?', a: 'No. The portal opens in the browser of a computer, tablet or phone.' },
        { q: 'Can I use it only for patients at my counter?', a: 'Yes. Add a request, print the bill and make the report in the same way, without any booking from the app.' },
    ] },
    { title: 'Tests and prices', items: [
        { q: 'Who sets the price?', a: 'You do. Tick the tests you do in the catalogue and write your own price beside each.' },
        { q: 'A patient sent only a photo of a prescription. What now?', a: 'You call the patient, agree on the tests, the price and the time, and confirm. The patient can pay only after that.' },
        { q: 'Can I collect samples from home?', a: 'Yes. The request shows the address and the time that you agreed on.' },
        { q: 'Can I add tax to a bill?', a: 'Yes. Switch it on in the settings and write its name and rate. It is then on every bill.' },
    ] },
    { title: 'Reports', items: [
        { q: 'How do I make a report?', a: 'Type the results into the prepared lines, or upload a report that your machine has already made.' },
        { q: 'Does the portal mark high and low values?', a: 'Yes, when the normal range is a plain one such as 12 - 15. Ranges that depend on age or sex are left to your pathologist.' },
        { q: 'Whose name is on the report?', a: 'Yours: the name and address of the laboratory, your colour, and the name, title and registration number of your pathologist.' },
        { q: 'How does the patient get it?', a: 'A patient who booked in the app finds it in the account as soon as you complete it. For others you print it or save it as a PDF.' },
    ] },
    { title: 'Money and people', items: [
        { q: 'When do I get what patients paid online?', a: 'It is added to your wallet when the report is completed. You then ask for a payout to your bank account or UPI.' },
        { q: 'Can I follow commissions of agents?', a: 'Yes. Set a percentage for each agent. It is counted on the tests, before tax, and you see what you owe and what you have paid.' },
        { q: 'Can I see which doctors send patients?', a: 'Yes. The doctors named on your requests are listed with the number of patients.' },
        { q: 'Can patients see my phone number?', a: 'No. On Health Align they see only its support number. You call them from the request.' },
    ] },
];
export const COMMON = ['What does the portal cost?', 'Can I use it only for patients at my counter?', 'A patient sent only a photo of a prescription. What now?', 'How do I make a report?', 'How does the patient get it?', 'When do I get what patients paid online?'].map((q) => GROUPS.flatMap((g) => g.items).find((i) => i.q === q)!);
