const Application = require('../models/Application');
const Job = require('../models/Job');
const { sendStatusUpdateEmail } = require('../services/emailService');
const { uploadResume, fetchResume, deleteResume } = require('../services/resumeStorage');
const { evaluateResume } = require('../services/atsService');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const parseDate = require('../utils/parseDate');


const submitApplication = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'Resume file is required' });
    }

    let resumePublicId = null;

    try {
        const trimmedPhone = (req.body.phone || '').trim();
        const normalizedEmail = (req.body.email || '').trim().toLowerCase();
        const normalizedPhone = trimmedPhone.replace(/\D/g, '');
        const experienceYears = Number(req.body.experienceYears);

        if (!normalizedEmail || !normalizedPhone) {
            return res.status(400).json({ message: 'Email and Phone number are required' });
        }

        const existingApplication = await Application.findOne({
            jobId: req.body.jobId,
            $or: [
                { email: normalizedEmail },
                { phone: trimmedPhone },
                { phoneNormalized: normalizedPhone },
            ]
        }).lean();

        if (existingApplication) {
            const duplicateFields = [];
            if (existingApplication.email === normalizedEmail) duplicateFields.push('email');
            if (existingApplication.phone === trimmedPhone || existingApplication.phoneNormalized === normalizedPhone) duplicateFields.push('phone number');

            return res.status(409).json({
                message: `You have already applied for this job with this ${duplicateFields.join(' and ')}.`
            });
        }
        resumePublicId = await uploadResume(req.file);

        let atsScore = null;
        let missingSkills = [];
        let presentSkills = [];

        try {
            let resumeText = '';

            // check file type and parse accordingly
            if (req.file.mimetype === 'application/pdf' || req.file.originalname.toLowerCase().endsWith('.pdf')) {
                const pdfData = await pdfParse(req.file.buffer);
                resumeText = pdfData.text;
            } else if (req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || req.file.originalname.toLowerCase().endsWith('.docx')) {
                const docxData = await mammoth.extractRawText({ buffer: req.file.buffer });
                resumeText = docxData.value;
            } else {
                console.warn(`Unsupported file type for ATS evaluation: ${req.file.originalname}`);
            }

            if (resumeText) {
                // evaluate ATS score
                const job = await Job.findById(req.body.jobId);
                if (job) {
                    const evaluation = await evaluateResume(resumeText, job.description, job.skills);
                    atsScore = evaluation.atsScore;
                    missingSkills = evaluation.missingSkills;
                    presentSkills = evaluation.presentSkills;
                }
            }
        } catch (err) {
            console.error('Error during ATS evaluation:', err);
        }

        const application = new Application({
            jobId: req.body.jobId,
            name: req.body.name,
            email: normalizedEmail,
            phone: trimmedPhone,
            phoneNormalized: normalizedPhone,
            experienceYears: isNaN(experienceYears) ? 0 : experienceYears,
            resumePublicId,
            atsScore,
            missingSkills,
            presentSkills
        });

        const newApplication = await application.save();
        res.status(201).json(newApplication);
    } catch (err) {
        console.error('Application error:', err.message);
        // The application wasn't saved, so don't leave its resume behind.
        if (resumePublicId) {
            await deleteResume({ resumePublicId }).catch((error) => {
                console.error(`Resume ${resumePublicId} was left on Cloudinary:`, error.message);
            });
        }
        res.status(400).json({ message: 'Error uploading resume: ' + err.message });
    }
};

const getAllApplications = async (req, res) => {
    try {
        const applications = await Application.find().sort({ submittedAt: -1 }).populate('jobId', 'title skills');
        res.json(applications);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getResume = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id);
        const resume = application && await fetchResume(application);
        if (!resume) return res.status(404).json({ message: 'Resume not found' });

        res.set({
            'Content-Type': resume.contentType,
            'Content-Disposition': `inline; filename="resume${resume.extension}"`,
            'Cache-Control': 'private, no-store',
            'X-Content-Type-Options': 'nosniff',
        });
        res.send(resume.buffer);
    } catch (err) {
        console.error('Resume download error:', err.message);
        res.status(502).json({ message: 'The resume could not be opened' });
    }
};

const updateApplicationStatus = async (req, res) => {
    try {
        const { status: newStatus } = req.body;

        if (!newStatus) {
            return res.status(400).json({ message: 'Status is required' });
        }

        const application = await Application.findById(req.params.id).populate('jobId', 'title');
        if (!application) return res.status(404).json({ message: 'Application not found' });

        const oldStatus = application.status;

        if (oldStatus === newStatus) {
            return res.json({ ...application.toObject(), emailSent: false });
        }

        // Use updateOne to bypass unique index conflicts on deleted-job applications
        await Application.updateOne({ _id: req.params.id }, { $set: { status: newStatus } });

        // Send email notification
        const jobTitle = application.jobId ? application.jobId.title : 'Position';
        const emailResult = await sendStatusUpdateEmail(
            application.email,
            application.name,
            jobTitle,
            newStatus
        );

        if (!emailResult.success) {
            console.error('Failed to send email:', emailResult.error);
        }

        const updatedApplication = await Application.findById(req.params.id).populate('jobId', 'title');

        res.json({
            ...updatedApplication.toObject(),
            emailSent: emailResult.success
        });
    } catch (err) {
        console.error('Status update error:', err.message);
        res.status(500).json({ message: err.message });
    }
};

const deleteApplication = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        // The file goes first: if that fails, the application stays and can be deleted again.
        try {
            await deleteResume(application);
        } catch (err) {
            console.error('Resume delete error:', err.message);
            return res.status(502).json({ message: 'The resume could not be deleted, so the application was kept' });
        }

        await application.deleteOne();
        res.json({ message: 'Application deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const toggleSavedResume = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id).populate('jobId', 'title');
        if (!application) return res.status(404).json({ message: 'Application not found' });

        const shouldSave = Boolean(req.body.isSavedForFuture);
        application.isSavedForFuture = shouldSave;
        application.savedForFutureAt = shouldSave ? new Date() : null;

        const updatedApplication = await application.save();
        res.json(updatedApplication);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

const deleteAllApplications = async (req, res) => {
    try {
        const { jobRole, status, experience, atsScore } = req.query;
        const before = parseDate(req.query.before);
        if (!before) return res.status(400).json({ message: 'A valid date is required' });

        const filter = { submittedAt: { $lt: before } };

        // Status filter
        if (status && status !== 'all') {
            filter.status = status;
        }

        // ATS score filter — delete below this threshold
        if (atsScore && atsScore !== 'all') {
            const threshold = parseInt(atsScore, 10);
            filter.atsScore = { $lt: threshold };
        }

        // Experience filter
        if (experience && experience !== 'all') {
            if (experience === '0') {
                filter.experienceYears = 0;
            } else if (experience === '1-2') {
                filter.experienceYears = { $gte: 1, $lte: 2 };
            } else if (experience === '3-5') {
                filter.experienceYears = { $gte: 3, $lte: 5 };
            } else if (experience === '6+') {
                filter.experienceYears = { $gte: 6 };
            }
        }

        // Job role filter — need to look up the job _id by title
        if (jobRole && jobRole !== 'all') {
            const job = await Job.findOne({ title: jobRole });
            if (job) {
                filter.jobId = job._id;
            } else {
                // No matching job found — nothing to delete
                return res.json({ message: '0 application(s) deleted' });
            }
        }

        const applications = await Application.find(filter);
        const deletedIds = [];

        // In small groups, so a large delete doesn't flood Cloudinary.
        for (let i = 0; i < applications.length; i += 10) {
            await Promise.all(applications.slice(i, i + 10).map(async (application) => {
                try {
                    await deleteResume(application);
                    deletedIds.push(application._id);
                } catch (err) {
                    console.error('Resume delete error:', err.message);
                }
            }));
        }

        const { deletedCount } = await Application.deleteMany({ _id: { $in: deletedIds } });
        const keptCount = applications.length - deletedIds.length;
        if (keptCount > 0 && deletedCount === 0) {
            return res.status(502).json({ message: 'The resumes could not be deleted, so the applications were kept' });
        }
        res.json({ message: `${deletedCount} application(s) deleted`, deletedCount, keptCount });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    submitApplication,
    getAllApplications,
    getResume,
    updateApplicationStatus,
    toggleSavedResume,
    deleteApplication,
    deleteAllApplications
};
