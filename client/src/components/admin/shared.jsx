export const EXPERIENCE_OPTIONS = [
    ['0', 'Freshers only'],
    ['1-2', '1 to 2 years'],
    ['3-5', '3 to 5 years'],
    ['6+', '6 years or more'],
];

export const STATUSES = ['Pending', 'Under Review', 'Shortlisted', 'Rejected', 'Accepted'];

const STATUS_COLORS = {
    Pending: '#f5b61b',
    'Under Review': 'var(--status-review)',
    Shortlisted: '#44b649',
    Rejected: 'var(--status-rejected)',
    Accepted: 'var(--status-accepted)',
};

export const statusColor = (status) => STATUS_COLORS[status] || 'var(--field-line)';

export const matchesExperience = (years, range) => {
    const value = Number(years ?? 0);
    if (range === '0') return value === 0;
    if (range === '1-2') return value >= 1 && value <= 2;
    if (range === '3-5') return value >= 3 && value <= 5;
    if (range === '6+') return value >= 6;
    return true;
};

export const formatYears = (years) => `${years ?? 0} ${Number(years ?? 0) === 1 ? 'year' : 'years'}`;

export const formatDate = (date) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Bulk deletes cover the whole of the chosen day.
export const endOfDay = (date) => {
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    return end;
};

export const isPdf = (file) => file.type === 'application/pdf';

const resumeExtension = (file) => {
    if (isPdf(file)) return 'pdf';
    return file.type === 'application/msword' ? 'doc' : 'docx';
};

// Saves an already loaded resume to the admin's computer.
export const saveResume = ({ name }, file) => {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${name} resume.${resumeExtension(file)}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const jobTitle = (application) => application.jobId?.title || 'Deleted job';
