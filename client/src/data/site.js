const mapLinks = (place) => ({
    mapUrl: `https://www.google.com/maps?q=${encodeURIComponent(place)}&z=17`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`,
});

export const CONTACT = {
    company: 'Elogixa Technology India Pvt Ltd',
    email: 'contact@elogixa.co.in',
    phone: '+91 8123 175 247',
    phoneHref: 'tel:+918123175247',
};

// Change this whenever the wording of the privacy page changes.
export const PRIVACY_UPDATED = '26 December 2026';

// The first office is the one shown when the page opens.
export const OFFICES = [
    {
        city: 'Karkala',
        postalCode: '574104',
        addressLines: ['2nd floor, Prime City Center', 'Sadanand Kamath Road', 'Karkala, Karnataka 574104'],
        ...mapLinks('Elogixa Technology India Private Limited Karkala'),
    },
    {
        city: 'Bengaluru',
        postalCode: '560048',
        addressLines: ['S-1207, 2nd floor, Tower A, Ardente Office One', '5 Hoodi Circle, ITPB Main Road, Mahadevpura', 'Bengaluru, Karnataka 560048'],
        ...mapLinks('Ardente Office One, Hoodi Circle, Mahadevapura, Bengaluru 560048'),
    },
];

export const SOCIAL_LINKS = [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/elogixatechnology/' },
    { name: 'Instagram', url: 'https://www.instagram.com/connectelogixa/' },
    { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61573488577667' },
    { name: 'X', url: 'https://x.com/connectelogixa' },
];

// Each logo has two files in public/clients: name.png, and name-dark.png for dark mode.
export const CLIENTS = [
    { name: 'Ivanhoe Mines', logo: 'ivanhoe-mines' },
    { name: 'Sandvik', logo: 'sandvik' },
    { name: 'Kamoa Copper', logo: 'kamoa-copper' },
    { name: 'Malabar Group', logo: 'malabar-group' },
    { name: 'Jinchuan', logo: 'jinchuan' },
    { name: 'DRA', logo: 'dra' },
    { name: 'KICO, Kipushi Corporation', logo: 'kico' },
    { name: 'Liquid Telecom', logo: 'liquid-telecom' },
];

// Logos are in public/partners, with the same two-file naming as the client logos.
export const PARTNER_GROUPS = [
    {
        use: 'Computers and servers',
        partners: [
            { name: 'Dell', logo: 'dell' },
            { name: 'HP', logo: 'hp' },
            { name: 'Hewlett Packard Enterprise', logo: 'hpe' },
            { name: 'Lenovo', logo: 'lenovo' },
        ],
    },
    {
        use: 'Networks and security',
        partners: [
            { name: 'Cisco', logo: 'cisco' },
            { name: 'Fortinet', logo: 'fortinet' },
            { name: 'Palo Alto Networks', logo: 'palo-alto' },
            { name: 'Barracuda', logo: 'barracuda' },
        ],
    },
    {
        use: 'Racks, power and printing',
        partners: [
            { name: 'Rittal', logo: 'rittal' },
            { name: 'APC', logo: 'apc' },
            { name: 'Eaton', logo: 'eaton' },
            { name: 'Ricoh', logo: 'ricoh' },
        ],
    },
    {
        use: 'Cameras, communications and software',
        partners: [
            { name: 'Hikvision', logo: 'hikvision' },
            { name: 'Motorola', logo: 'motorola' },
            { name: 'Mitel', logo: 'mitel' },
            { name: 'Adobe', logo: 'adobe' },
        ],
    },
];

// `title` is the value stored with each enquiry, so keep it stable.
export const SERVICE_GROUPS = [
    {
        name: 'Run',
        summary: 'We look after the systems you already depend on.',
        services: [
            {
                slug: 'managed-it',
                title: 'Fully Managed IT Services',
                description: 'We manage your IT operations end to end and keep them reliable, secure and performing well.',
                image: '/service-managed-it.jpg',
                alt: 'Illuminated circuit traces on a dark board',
                requests: ['Our systems keep going down.', 'We need someone to look after our IT.', 'We want to switch IT providers.'],
            },
            {
                slug: 'data-center',
                title: 'Data Center Solutions',
                description: 'We design, build and manage data centers, including modular units for remote sites.',
                image: '/Data_centers.webp',
                alt: 'Technician checking cabling in a server cabinet',
                requests: ['We’re running out of rack space.', 'We need to move our servers.', 'We’re planning a new server room.'],
            },
            {
                slug: 'printing',
                title: 'Managed Printing Services',
                description: 'We run your printers and keep print costs down, so documents move through the office without delays.',
                image: '/service-printing.jpg',
                alt: 'Two people going through printed documents at a desk',
                requests: ['Our printers keep breaking down.', 'We’re spending too much on printing.', 'We need printers for a new office.'],
            },
            {
                slug: 'cybersecurity',
                title: 'Cybersecurity',
                description: 'We monitor your systems for threats, respond to incidents and strengthen your defences.',
                image: '/service-cybersecurity.jpg',
                alt: 'Person at a desk pointing to code on two monitors',
                requests: ['We think we’ve been hacked.', 'We need someone to monitor our security.', 'We want our security checked.'],
            },
        ],
    },
    {
        name: 'Build',
        summary: 'We design and set up what your business needs next.',
        services: [
            {
                slug: 'infrastructure',
                title: 'IT Infrastructure Solutions',
                description: 'We plan and install the networks, servers and storage your business runs on.',
                image: '/service-infrastructure.jpg',
                alt: 'Close view of chips and capacitors on a motherboard',
                requests: ['We’re opening a new office.', 'Our network is slow.', 'We need new servers or storage.'],
            },
            {
                slug: 'software',
                title: 'Software Solutions',
                description: 'We supply software from leading vendors, write custom tools and connect them to what you already use.',
                image: '/service-software.jpg',
                alt: 'Person working on a laptop at a small table',
                requests: ['We need a custom app.', 'Our tools don’t work together.', 'We’ve outgrown our spreadsheets.'],
            },
            {
                slug: 'cctv',
                title: 'CCTV & Access Control',
                description: 'We install and maintain cameras and door access systems, so you can see and control who comes in.',
                image: '/service-cctv.jpg',
                alt: 'Tablet showing four live camera views',
                requests: ['We need CCTV at our site.', 'We need door access control.', 'Our cameras aren’t working.'],
            },
            {
                slug: 'audio-visual',
                title: 'Audio Visual Solutions',
                description: 'We equip boardrooms, training centers and auditoriums with screens, sound and video calling.',
                image: '/service-audio-visual.jpg',
                alt: 'Person wearing headphones editing sound on a large monitor',
                requests: ['We’re fitting out a meeting room.', 'Our video calls don’t work well.', 'We need sound for an auditorium.'],
            },
            {
                slug: 'process-cameras',
                title: 'Industrial Process Cameras',
                description: 'We set up cameras that let plant teams watch production as it happens and catch problems early.',
                image: '/service-process-cameras.jpg',
                alt: 'Weatherproof camera mounted above a city skyline',
                requests: ['We need to monitor a production line.', 'We need cameras for a harsh site.', 'We want to upgrade our plant cameras.'],
            },
        ],
    },
    {
        name: 'Repair',
        summary: 'We fix the hardware on and under your desks.',
        services: [
            {
                slug: 'repairs',
                title: 'Desktop & Laptop Repairs',
                description: 'We repair and maintain desktops, laptops and UPS systems.',
                image: '/service-repairs.jpg',
                alt: 'Open hard drive showing the platter and read arm',
                requests: ['A laptop won’t start.', 'A computer is running slowly.', 'Our UPS needs attention.'],
            },
        ],
    },
];

export const SERVICES = SERVICE_GROUPS.flatMap((group) => group.services);

// Listed in the footer, in this order. The rest are behind its "View more" link.
export const FOOTER_SERVICES = ['managed-it', 'infrastructure', 'data-center', 'printing', 'software', 'repairs']
    .map((slug) => SERVICES.find((service) => service.slug === slug));

// `request` is the position of one of the service's ready-made requests, if one was picked.
export const enquiryLink = (slug, request) => (
    `/?service=${slug}${request === undefined ? '' : `&request=${request}`}#contact`
);

export const isReadyMadeRequest = (message) => SERVICES.some(({ requests }) => requests.includes(message));
