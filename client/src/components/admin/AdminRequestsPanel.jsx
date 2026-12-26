import React from 'react';
import { PanelHeader } from './AdminUI';

const AdminRequestsPanel = ({ requests, busyIds, onApprove, onDecline }) => (
    <section>
        <PanelHeader title="Admin requests" note="Approved people can see every applicant and message, so only approve people you know. If you decline, they keep a normal account." />
        {requests.length === 0 ? (
            <p className="py-10 text-lg">No one is waiting for approval.</p>
        ) : (
            <ul>
                {requests.map((request) => (
                    <li key={request._id} className="admin-row sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                        <div className="min-w-0">
                            <h2 className="font-semibold text-lg">{request.username}</h2>
                            <p className="break-all">{request.email}</p>
                        </div>
                        <div className="flex gap-3">
                            <button type="button" onClick={() => onApprove(request._id)} disabled={Boolean(busyIds[request._id])} className="btn-primary disabled:opacity-60">Approve</button>
                            <button type="button" onClick={() => onDecline(request._id)} disabled={Boolean(busyIds[request._id])} className="btn-outline disabled:opacity-60">Decline</button>
                        </div>
                    </li>
                ))}
            </ul>
        )}
    </section>
);

export default AdminRequestsPanel;
