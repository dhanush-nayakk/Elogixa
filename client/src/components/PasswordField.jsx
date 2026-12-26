import React, { useState } from 'react';
import Field from './Field';

const PasswordField = ({ id, ...inputProps }) => {
    const [visible, setVisible] = useState(false);

    return (
        <Field id={id} label="Password">
            <div className="relative">
                <input id={id} type={visible ? 'text' : 'password'} className="site-field pr-18" required {...inputProps} />
                <button
                    type="button"
                    onClick={() => setVisible(!visible)}
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-4 font-medium cursor-pointer"
                >
                    {visible ? 'Hide' : 'Show'}
                </button>
            </div>
        </Field>
    );
};

export default PasswordField;
