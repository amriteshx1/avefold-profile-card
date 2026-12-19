import { useEffect, useId, useRef, useState } from 'react';

interface ShareProfileButtonProps {
  name: string;
  role: string;
}

export function ShareProfileButton({ name, role }: ShareProfileButtonProps) {
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');
  const [manualLink, setManualLink] = useState('');
  const linkId = useId();
  const linkInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (manualLink) {
      linkInput.current?.focus();
      linkInput.current?.select();
    }
  }, [manualLink]);

  async function shareProfile() {
    if (pending) return;

    setPending(true);
    setStatus('');
    setManualLink('');
    const url = window.location.href;

    try {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: name, text: role, url });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') return;
          // If the share sheet could not open, offer the link instead.
        }
      }

      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setStatus('Link copied.');
      } else {
        setManualLink(url);
      }
    } catch {
      setManualLink(url);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="profile-action share-button"
        aria-disabled={pending}
        onClick={shareProfile}
      >
        <span className="share-icon" aria-hidden="true" />
        Share profile
      </button>
      <p className="share-status" role="status">{status}</p>
      {manualLink && (
        <div className="manual-link mt-3">
          <label className="block" htmlFor={linkId}>Copy this link</label>
          <input className="mt-1.5 w-full" id={linkId} ref={linkInput} readOnly value={manualLink} />
        </div>
      )}
    </>
  );
}
