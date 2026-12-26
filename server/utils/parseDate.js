// Returns null unless the value is one valid date. Bulk deletes must refuse null, or they would delete everything.
const parseDate = (value) => {
    if (typeof value !== 'string' || !value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

module.exports = parseDate;
