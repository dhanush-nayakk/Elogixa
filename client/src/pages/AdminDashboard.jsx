import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import ThemeToggle from '../components/ThemeToggle';
import AdminRequestsPanel from '../components/admin/AdminRequestsPanel';
import ApplicationsPanel from '../components/admin/ApplicationsPanel';
import JobsPanel from '../components/admin/JobsPanel';
import MessagesPanel from '../components/admin/MessagesPanel';
import SavedPanel from '../components/admin/SavedPanel';
import { DeleteApplicationsDialog, DeleteItemDialog, DeleteMessagesDialog, ResumeDialog } from '../components/admin/AdminDialogs';
import { endOfDay, saveResume } from '../components/admin/shared';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || '';
const EMPTY_DATA = { jobs: [], applications: [], messages: [], pendingAdmins: [] };
const DELETE_PATHS = { job: '/jobs', application: '/applications', message: '/contact' };
const asList = ({ data }) => (Array.isArray(data) ? data : []);

const AdminDashboard = () => {
    const [{ jobs, applications, messages, pendingAdmins }, setData] = useState(EMPTY_DATA);
    const [loadState, setLoadState] = useState('loading'); // 'loading' | 'ready' | 'error'
    const [busyIds, setBusyIds] = useState({});
    const [dialog, setDialog] = useState(null); // { kind, ...details }
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const authAxios = useMemo(() => {
        const instance = axios.create({ baseURL: `${API_BASE_URL}/api` });
        instance.interceptors.request.use((config) => {
            const token = localStorage.getItem('adminToken');
            if (token) config.headers.Authorization = `Bearer ${token}`;
            return config;
        });
        return instance;
    }, []);

    const logOut = useCallback(() => {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
    }, [navigate]);

    const fetchData = useCallback(() => (
        Promise.all([
            authAxios.get('/jobs'),
            authAxios.get('/applications'),
            authAxios.get('/contact'),
            authAxios.get('/auth/pending-admins'),
        ]).then(([jobsRes, applicationsRes, messagesRes, adminsRes]) => {
            setData({
                jobs: asList(jobsRes),
                applications: asList(applicationsRes),
                messages: asList(messagesRes),
                pendingAdmins: asList(adminsRes),
            });
            setLoadState('ready');
        }).catch((err) => {
            console.error('Error fetching dashboard data:', err);
            if (err.response?.status === 401) {
                logOut();
                return;
            }
            // Keep showing data that already loaded; only a failed first load replaces the page.
            setLoadState((current) => (current === 'ready' ? current : 'error'));
            toast.error('Couldn’t load the latest data');
        })
    ), [authAxios, logOut]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Runs a change, refreshes the data and resolves to whether it worked.
    const runAction = async (request, { success, failure }) => {
        try {
            const response = await request();
            toast.success(typeof success === 'function' ? success(response.data) : success);
            fetchData();
            return true;
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401) logOut();
            else if (failure) toast.error(failure);
            return false;
        }
    };

    const runRowAction = async (id, request, messagesForAction) => {
        setBusyIds((current) => ({ ...current, [id]: true }));
        await runAction(request, messagesForAction);
        setBusyIds((current) => ({ ...current, [id]: false }));
    };

    const handleStatusChange = (id, status) => runRowAction(
        id,
        () => authAxios.patch(`/applications/${id}/status`, { status }),
        {
            success: ({ emailSent }) => {
                // The server reports "Pending" as emailed, but never sends one for it.
                if (status === 'Pending') return 'Status changed';
                return emailSent ? 'Status changed and applicant emailed' : 'Status changed, but the email couldn’t be sent';
            },
            failure: 'Couldn’t change the status',
        },
    );

    const handleToggleSaved = ({ _id, isSavedForFuture }) => runRowAction(
        _id,
        () => authAxios.patch(`/applications/${_id}/save`, { isSavedForFuture: !isSavedForFuture }),
        { success: isSavedForFuture ? 'Removed from saved applicants' : 'Applicant saved', failure: 'Couldn’t update saved applicants' },
    );

    const handleApprove = (id) => runRowAction(
        id,
        () => authAxios.put(`/auth/pending-admins/${id}/approve`),
        { success: 'Admin approved', failure: 'Couldn’t approve the request' },
    );

    const handleDecline = (id) => runRowAction(
        id,
        () => authAxios.delete(`/auth/pending-admins/${id}/reject`),
        { success: 'Request declined', failure: 'Couldn’t decline the request' },
    );

    // Dialog actions report their own failures, so no failure toast.
    const handleCreateJob = (job) => runAction(() => authAxios.post('/jobs', job), { success: 'Job posted' });

    const handleDeleteItem = ({ type, id }) => runAction(
        () => authAxios.delete(`${DELETE_PATHS[type]}/${id}`),
        { success: `${type[0].toUpperCase()}${type.slice(1)} deleted` },
    );

    const handleDeleteMessages = (date) => runAction(
        () => authAxios.delete('/contact', { params: { before: endOfDay(date).toISOString() } }),
        { success: 'Messages deleted' },
    );

    const loadResume = useCallback(({ _id }) => (
        authAxios.get(`/applications/${_id}/resume`, { responseType: 'blob' }).then(({ data }) => data)
    ), [authAxios]);

    const handleDownloadResume = async (application) => {
        setBusyIds((current) => ({ ...current, [application._id]: true }));
        try {
            saveResume(application, await loadResume(application));
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401) logOut();
            else toast.error(err.response?.status === 404 ? 'This resume no longer exists' : 'Couldn’t download the resume');
        }
        setBusyIds((current) => ({ ...current, [application._id]: false }));
    };

    const handleDeleteApplications = (date, filters) => {
        const params = { before: endOfDay(date).toISOString() };
        Object.entries(filters).forEach(([name, value]) => {
            if (value !== 'all') params[name] = value;
        });
        return runAction(() => authAxios.delete('/applications', { params }), {
            success: ({ deletedCount, keptCount }) => (keptCount > 0
                ? `${deletedCount} deleted. ${keptCount} kept because the resume couldn’t be deleted. Try again.`
                : 'Applications deleted'),
        });
    };

    const askToDelete = (type, nameKey) => (item) => setDialog({ kind: 'delete-item', type, id: item._id, name: item[nameKey] });
    const viewResume = (application) => setDialog({ kind: 'resume', application });
    const closeDialog = () => setDialog(null);

    const roleOptions = useMemo(
        () => [...new Set(jobs.map((job) => job.title).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
        [jobs],
    );
    const savedApplications = applications.filter((app) => app.isSavedForFuture);

    const tabs = [
        { key: 'applications', label: 'Applications', count: applications.length },
        { key: 'messages', label: 'Messages', count: messages.length },
        { key: 'jobs', label: 'Jobs', count: jobs.length },
        { key: 'saved', label: 'Saved applicants', count: savedApplications.length },
        { key: 'requests', label: 'Admin requests', count: pendingAdmins.length },
    ];
    const activeTab = tabs.find(({ key }) => key === searchParams.get('tab'))?.key || 'applications';

    return (
        <div className="min-h-screen bg-background lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
            <div className="bg-panel text-white lg:sticky lg:top-0 lg:h-screen flex flex-col">
                <div className="flex items-center justify-between px-4 sm:px-6 py-4 lg:py-7">
                    <img src="/elogixa-logo-dark.png" alt="Elogixa admin" className="h-11 lg:h-14 w-auto" />
                    <div className="lg:hidden flex items-center gap-3">
                        <ThemeToggle className="p-3" />
                        <button type="button" onClick={logOut} className="site-link font-semibold cursor-pointer">Log out</button>
                    </div>
                </div>
                <nav aria-label="Admin" className="flex lg:flex-col overflow-x-auto">
                    {tabs.map(({ key, label, count }) => (
                        <button
                            key={key}
                            type="button"
                            aria-current={activeTab === key ? 'page' : undefined}
                            onClick={() => setSearchParams({ tab: key })}
                            className="admin-tab"
                        >
                            {label}
                            {loadState === 'ready' && <span className="tabular-nums font-normal">{count}</span>}
                        </button>
                    ))}
                </nav>
                <div className="hidden lg:flex flex-col items-start gap-5 mt-auto p-6">
                    <ThemeToggle showLabel className="font-semibold hover:underline underline-offset-4" />
                    <button type="button" onClick={logOut} className="site-link font-semibold cursor-pointer">Log out</button>
                </div>
            </div>

            <main className="min-w-0 px-4 sm:px-6 lg:px-10 py-8 lg:py-10 max-w-[80rem]">
                {loadState === 'loading' && <p role="status" className="text-lg">Loading…</p>}
                {loadState === 'error' && (
                    <div role="alert">
                        <p className="text-lg">We couldn’t load the dashboard. Check your connection and try again.</p>
                        <button type="button" onClick={() => { setLoadState('loading'); fetchData(); }} className="btn-primary mt-6">Try again</button>
                    </div>
                )}
                {loadState === 'ready' && (
                    <>
                        {activeTab === 'applications' && (
                            <ApplicationsPanel
                                applications={applications}
                                roleOptions={roleOptions}
                                busyIds={busyIds}
                                onStatusChange={handleStatusChange}
                                onToggleSaved={handleToggleSaved}
                                onViewResume={viewResume}
                                onDownloadResume={handleDownloadResume}
                                onDelete={askToDelete('application', 'name')}
                                onBulkDelete={() => setDialog({ kind: 'delete-applications' })}
                            />
                        )}
                        {activeTab === 'messages' && (
                            <MessagesPanel messages={messages} onDelete={askToDelete('message', 'name')} onBulkDelete={() => setDialog({ kind: 'delete-messages' })} />
                        )}
                        {activeTab === 'jobs' && (
                            <JobsPanel jobs={jobs} applications={applications} onCreate={handleCreateJob} onDelete={askToDelete('job', 'title')} />
                        )}
                        {activeTab === 'saved' && (
                            <SavedPanel applications={savedApplications} busyIds={busyIds} onToggleSaved={handleToggleSaved} onViewResume={viewResume} />
                        )}
                        {activeTab === 'requests' && (
                            <AdminRequestsPanel requests={pendingAdmins} busyIds={busyIds} onApprove={handleApprove} onDecline={handleDecline} />
                        )}
                    </>
                )}
            </main>

            {dialog?.kind === 'resume' && <ResumeDialog application={dialog.application} loadResume={loadResume} onClose={closeDialog} />}
            {dialog?.kind === 'delete-item' && (
                <DeleteItemDialog type={dialog.type} name={dialog.name} onConfirm={() => handleDeleteItem(dialog)} onClose={closeDialog} />
            )}
            {dialog?.kind === 'delete-messages' && <DeleteMessagesDialog messages={messages} onConfirm={handleDeleteMessages} onClose={closeDialog} />}
            {dialog?.kind === 'delete-applications' && (
                <DeleteApplicationsDialog applications={applications} roleOptions={roleOptions} onConfirm={handleDeleteApplications} onClose={closeDialog} />
            )}
        </div>
    );
};

export default AdminDashboard;
