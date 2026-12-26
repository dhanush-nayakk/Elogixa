import React, { useEffect, useRef } from 'react';
import { styleChat } from '../chatStyles';

const DIALOGFLOW_SCRIPT_ID = 'dialogflow-messenger-script';

// Offered under the greeting. The ones without a link are sent as the visitor's message.
const SUGGESTIONS = [
    { text: 'Current job openings' },
    { text: 'Contact the team' },
    { text: 'Our services', link: '/services' },
];

const Chatbot = () => {
    const ref = useRef(null);

    useEffect(() => {
        if (!document.getElementById(DIALOGFLOW_SCRIPT_ID)) {
            const script = document.createElement('script');
            script.id = DIALOGFLOW_SCRIPT_ID;
            script.src = 'https://www.gstatic.com/dialogflow-console/fast/messenger/bootstrap.js?v=1';
            script.async = true;
            document.body.appendChild(script);
        }
    }, []);

    useEffect(() => styleChat(ref.current), []);

    useEffect(() => {
        const handleResponse = ({ detail }) => {
            if (detail?.response?.queryResult?.action !== 'input.welcome') return;
            // Wait for the widget to add the greeting, so the suggestions land below it.
            setTimeout(() => ref.current?.renderCustomCard?.([{ type: 'chips', options: SUGGESTIONS }]), 300);
        };
        window.addEventListener('df-response-received', handleResponse);
        return () => window.removeEventListener('df-response-received', handleResponse);
    }, []);

    return (
        <df-messenger
            ref={ref}
            data-lenis-prevent="" // the chat scrolls itself, not the page behind it
            intent="WELCOME"
            wait-open="" // greet when the chat is opened, not in a popup over the page
            chat-title="Ask Elogixa"
            chat-icon="/chat-icon.svg"
            agent-id="81a93501-7817-4cf8-a875-1cc90bf221ad"
            language-code="en"
        />
    );
};

export default Chatbot;
