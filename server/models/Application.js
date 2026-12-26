const mongoose = require('mongoose');

// Where the resume is stored never leaves the server. Admins open it through /api/applications/:id/resume.
const hideResumeLocation = (doc, output) => {
    delete output.resumePublicId;
    delete output.resumePath;
    return output;
};

const applicationSchema = new mongoose.Schema({
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
    },
    phone: {
        type: String,
        required: true,
        trim: true,
    },
    phoneNormalized: {
        type: String,
        required: true,
        trim: true,
    },
    experienceYears: {
        type: Number,
        required: true,
        min: 0,
    },
    // Cloudinary ID of a private file. See services/resumeStorage.js.
    resumePublicId: {
        type: String,
    },
    // Public link, only on applications from before resumes were private.
    resumePath: {
        type: String,
    },
    resumeOriginalName: {
        type: String,
        default: '',
    },
    atsScore: {
        type: Number,
        default: null,
    },
    missingSkills: {
        type: [String],
        default: [],
    },
    presentSkills: {
        type: [String],
        default: [],
    },
    status: {
        type: String,
        enum: ['Pending', 'Under Review', 'Shortlisted', 'Rejected', 'Accepted'],
        default: 'Pending',
    },
    isSavedForFuture: {
        type: Boolean,
        default: false,
    },
    savedForFutureAt: {
        type: Date,
        default: null,
    },
    submittedAt: {
        type: Date,
        default: Date.now,
    },
}, {
    toJSON: { transform: hideResumeLocation },
    toObject: { transform: hideResumeLocation },
});

applicationSchema.index({ jobId: 1, email: 1 }, { unique: true });
applicationSchema.index({ jobId: 1, phoneNormalized: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
