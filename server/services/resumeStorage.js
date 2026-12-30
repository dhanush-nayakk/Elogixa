const path = require('path');
const { randomUUID } = require('crypto');
const cloudinary = require('../config/cloudinaryConfig');

const CONTENT_TYPES = {
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};



// "authenticated" files can't be opened from their Cloudinary address; every request must be signed.
const PRIVATE = { resource_type: 'raw', type: 'authenticated' };

// Resolves to the file's Cloudinary ID. Never store or send its secure_url: that link is signed and doesn't expire.
const uploadResume = (file) => new Promise((resolve, reject) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const stream = cloudinary.uploader.upload_stream(
        { ...PRIVATE, public_id: `resumes/${randomUUID()}${extension}` },
        (error, result) => (result ? resolve(result.public_id) : reject(error)),
    );
    stream.end(file.buffer);
});

// Older applications hold a public link in resumePath instead of an ID.
const parsePublicLink = (link) => {
    const match = /^https?:\/\/res\.cloudinary\.com\/[^/]+\/(image|raw|video)\/upload\/(?:v\d+\/)?([^?#]+)$/.exec(link || '');
    if (!match) return null;
    const [, resourceType, encodedName] = match;
    const name = decodeURIComponent(encodedName);
    return {
        url: link,
        extension: path.extname(name).toLowerCase(),
        // Only raw files keep the extension in their ID.
        publicId: resourceType === 'raw' ? name : name.replace(/\.[^./]+$/, ''),
        options: { resource_type: resourceType, type: 'upload' },
    };
};

const locate = ({ resumePublicId, resumePath }) => {
    if (!resumePublicId) return parsePublicLink(resumePath);
    return {
        url: cloudinary.utils.private_download_url(resumePublicId, '', {
            ...PRIVATE,
            expires_at: Math.floor(Date.now() / 1000) + 60,
        }),
        extension: path.extname(resumePublicId).toLowerCase(),
        publicId: resumePublicId,
        options: PRIVATE,
    };
};

// Resolves to { buffer, contentType, extension }, or null if the file doesn't exist.
const fetchResume = async (application) => {
    const file = locate(application);
    if (!file) return null;
    const response = await fetch(file.url, { signal: AbortSignal.timeout(20000) });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Cloudinary answered ${response.status}`);
    return {
        buffer: Buffer.from(await response.arrayBuffer()),
        contentType: CONTENT_TYPES[file.extension] || 'application/octet-stream',
        extension: file.extension,
    };
};

// Resolves once the file is gone, including when it was already gone. Rejects if it may still exist.
const deleteResume = async (application) => {
    const file = locate(application);
    if (!file) return;
    const { result } = await cloudinary.uploader.destroy(file.publicId, { ...file.options, invalidate: true });
    if (result !== 'ok' && result !== 'not found') throw new Error(`Cloudinary answered "${result}"`);
};

module.exports = { uploadResume, fetchResume, deleteResume };
