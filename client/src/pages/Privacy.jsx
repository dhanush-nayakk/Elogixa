import React from 'react';
import PageTitle from '../components/PageTitle';
import { CONTACT, PRIVACY_UPDATED } from '../data/site';

// Describes what the server and embedded services really do. Update it when those change.
const SECTIONS = [
    {
        title: 'When you contact us',
        items: [
            'We save the name, email address, country, service and message you give us, and email a copy to our team so someone can reply.',
            'The chat is run by Google Dialogflow, so Google processes what you type there. If you send an enquiry through the chat, we save the same details as the contact form.',
        ],
    },
    {
        title: 'When you apply for a job',
        items: [
            'We save your name, email address, phone number, years of experience and resume. Resume files are stored with Cloudinary, a file hosting service.',
            'We send the text of your resume to Google’s Gemini AI, which compares it with the job and suggests a match score and a list of skills. Our team sees that score, and a person sets the status of your application.',
            'We email you when your application status changes. We may save your application to consider you for later roles.',
        ],
    },
    {
        title: 'When you create an account',
        items: [
            'We save your username, email address and a scrambled (hashed) version of your password, which we can’t read.',
            'If you continue with Google, we receive your name and email address from Google.',
        ],
    },
    {
        title: 'What your browser stores and loads',
        items: [
            'Your browser remembers your light or dark theme and, if you log in, keeps you logged in. We don’t use advertising or analytics trackers.',
            'The map, chat, Google log in and fonts load from Google, so Google receives your IP address and may set its own cookies.',
        ],
    },
    {
        title: 'Who handles your details',
        items: [
            'Elogixa staff use your details to reply to you, provide services and hire. We don’t sell them.',
            'Google, Cloudinary, our email sender Resend, and our website and database hosts process them for us. Some of these companies may store data outside your country.',
        ],
    },
];

const Privacy = () => (
    <main id="main" tabIndex={-1} className="pt-16 bg-background">
        <header className="site-width pt-14 pb-10 sm:pt-20">
            <PageTitle className="max-w-[16ch]">How we use your details</PageTitle>
            <p className="page-intro mt-6 text-lg sm:text-xl leading-relaxed max-w-[52ch]">
                What {CONTACT.company} collects through this website, why, and how to have it changed or deleted.
            </p>
            <p className="mt-4">Last updated {PRIVACY_UPDATED}</p>
        </header>
        <div className="site-width pb-20 sm:pb-28">
            {SECTIONS.map(({ title, items }) => (
                <section key={title} className="privacy-row">
                    <h2 className="text-2xl font-bold leading-tight">{title}</h2>
                    <div className="space-y-4 text-lg leading-relaxed max-w-[64ch]">
                        {items.map((item) => <p key={item}>{item}</p>)}
                    </div>
                </section>
            ))}
            <section className="privacy-row">
                <h2 className="text-2xl font-bold leading-tight">See, correct or delete your details</h2>
                <div className="space-y-4 text-lg leading-relaxed max-w-[64ch]">
                    <p>We keep your details until we no longer need them or you ask us to delete them.</p>
                    <p>
                        To ask for a copy, a correction or deletion, email{' '}
                        <a href={`mailto:${CONTACT.email}?subject=My%20personal%20details`} className="site-link font-semibold">{CONTACT.email}</a>{' '}
                        from the address you used with us.
                    </p>
                </div>
            </section>
        </div>
    </main>
);

export default Privacy;
