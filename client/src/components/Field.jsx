const Field = ({ id, label, hint, children }) => (
    <div>
        <label htmlFor={id} className="block mb-1.5 font-medium">{label}</label>
        {children}
        {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm">{hint}</p>}
    </div>
);

export default Field;
