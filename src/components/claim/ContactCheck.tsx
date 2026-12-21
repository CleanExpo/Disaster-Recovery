'use client';

import { useState } from 'react';

interface Props {
  id: string;
  label: string;
  /** True when the claim is theirs. */
  onGiven: (contact: string) => boolean;
}

/** Others may use this device: a claim is shown to a person who gives the email address or phone number on it. */
export default function ContactCheck({ id, label, onGiven }: Props): JSX.Element {
  const [contact, setContact] = useState('');
  const [wrong, setWrong] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setWrong(!onGiven(contact));
      }}
    >
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        autoComplete="off"
        className="mt-2 w-full rounded-lg border border-gray-500 bg-white px-3 py-2 text-gray-900"
      />
      {wrong && (
        <p role="alert" className="mt-2 text-amber-900">
          That does not match this claim. Please check it, or call 1300 309 361 for help.
        </p>
      )}
      <button
        type="submit"
        className="mt-3 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
      >
        Show this claim
      </button>
    </form>
  );
}
