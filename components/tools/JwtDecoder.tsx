'use client';

import { useState } from 'react';

type DecodedPart = {
  label: string;
  value: string;
};

function decodeBase64Url(part: string): string {
  const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function parsePart(label: string, encoded: string): DecodedPart {
  const decoded = decodeBase64Url(encoded);
  try {
    return { label, value: JSON.stringify(JSON.parse(decoded), null, 2) };
  } catch {
    throw new Error(`The JWT ${label.toLowerCase()} segment is not valid JSON.`);
  }
}

function claimDate(value: unknown): string | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return new Date(value * 1000).toLocaleString();
}

export default function JwtDecoder() {
  const [token, setToken] = useState('');
  const [parts, setParts] = useState<DecodedPart[] | null>(null);
  const [claims, setClaims] = useState<{ expiration: string | null; notBefore: string | null } | null>(null);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');

  function decode() {
    setParts(null);
    setClaims(null);
    setError('');
    setWarning('');

    const segments = token.trim().split('.');
    if (segments.length !== 3 || segments.some((segment) => segment.length === 0)) {
      setError('Expected a compact signed JWT with three non-empty segments. Encrypted JWTs cannot be decoded by this tool.');
      return;
    }

    try {
      const header = JSON.parse(decodeBase64Url(segments[0])) as unknown;
      const payload = JSON.parse(decodeBase64Url(segments[1])) as unknown;
      if (typeof header !== 'object' || header === null || Array.isArray(header)) {
        throw new Error('The JWT header must be a JSON object.');
      }
      if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
        throw new Error('The JWT payload must be a JSON object.');
      }

      const claimsObject = payload as { [key: string]: unknown };
      setParts([
        { label: 'Header', value: JSON.stringify(header, null, 2) },
        { label: 'Payload', value: JSON.stringify(payload, null, 2) },
      ]);
      setClaims({
        expiration: claimDate(claimsObject.exp),
        notBefore: claimDate(claimsObject.nbf),
      });

      const expiration = claimsObject.exp;
      if (typeof expiration === 'number' && expiration * 1000 <= Date.now()) {
        setWarning('The exp claim is in the past. This local display does not verify the token or establish whether a server will accept it.');
      } else {
        setWarning('Decoded only: the signature, issuer, audience, and authorization were not verified.');
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not decode this token.');
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10 text-center">
        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">JWT Decoder</h1>
        <p className="text-lg text-slate-600">Inspect a signed JWT&apos;s header and payload locally. This tool never verifies signatures.</p>
      </header>
      <label htmlFor="jwt-input" className="block text-sm font-medium text-slate-700">JWT token</label>
      <textarea id="jwt-input" value={token} onChange={(event) => setToken(event.target.value)} spellCheck={false} placeholder="Paste a three-part JWT here" className="mt-2 min-h-36 w-full rounded-xl border border-slate-300 p-4 font-mono text-sm" />
      <button type="button" onClick={decode} className="mt-4 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700">Decode token</button>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">{error}</p>}
      {warning && <p className="mt-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-900" role="status">{warning}</p>}
      {claims && (
        <dl className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
          <div><dt className="text-sm text-slate-500">Expiration (exp)</dt><dd className="font-medium text-slate-900">{claims.expiration ?? 'Not set or not numeric'}</dd></div>
          <div><dt className="text-sm text-slate-500">Not before (nbf)</dt><dd className="font-medium text-slate-900">{claims.notBefore ?? 'Not set or not numeric'}</dd></div>
        </dl>
      )}
      {parts && (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {parts.map((part) => (
            <section key={part.label}>
              <h2 className="mb-2 font-bold text-slate-900">{part.label}</h2>
              <pre className="min-h-48 overflow-auto rounded-xl bg-slate-900 p-4 text-sm text-slate-100">{part.value}</pre>
            </section>
          ))}
        </div>
      )}
      <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Never use decoded claims alone to grant access. Decoding is not signature verification. Avoid pasting production tokens into tools unless your security policy permits it.
      </p>
      <article className="prose prose-slate mt-10 max-w-none">
        <p>
          The free online JWT decoder helps developers inspect a signed token&apos;s header and
          payload while debugging authentication flows. It decodes locally for inspection only;
          it does not verify signatures or establish whether a token is trusted.
        </p>
        <h2>What a JWT decoder shows</h2>
        <p>
          A JSON Web Token in compact signed form contains a header, a payload, and a signature
          separated by periods. The header may identify a signing algorithm and key ID. The
          payload can contain registered claims such as <code>iss</code>, <code>sub</code>,
          <code> aud</code>, and <code>exp</code>, as well as application-specific data. These
          first two segments are Base64URL-encoded JSON, not encrypted by virtue of being a JWT.
        </p>
        <h2>Decoding does not validate trust</h2>
        <p>
          This page only decodes the first two segments. It does not check the signature,
          trusted issuer, intended audience, key rotation, revocation, or application
          authorization. A user can edit an unsigned payload and produce different decoded text.
          Applications must verify tokens with a trusted library and enforce their own access
          policy on the server.
        </p>
        <h2>Frequently asked questions</h2>
        <h3>Can I decode an encrypted JWT?</h3>
        <p>No. Encrypted compact tokens typically have five segments and require the appropriate decryption key; this decoder intentionally handles three-part signed tokens only.</p>
        <h3>Does an expired claim mean a server will reject the token?</h3>
        <p>The tool can display whether a numeric <code>exp</code> time is in the past, but only the application’s verified clock and token policy determine acceptance.</p>
        <h3>Is the pasted token sent to a server?</h3>
        <p>No. Decoding runs in this browser. Treat tokens as credentials and avoid sharing them unnecessarily.</p>
        <h2>How to inspect the displayed claims</h2>
        <p>
          Paste a compact token with three period-separated parts and choose <strong>Decode
          token</strong>. The page displays the parsed header and payload as formatted JSON, then
          shows readable times for numeric <code>exp</code> and <code>nbf</code> claims. These
          dates are only a convenience for understanding the encoded data; clock skew, issuer
          rules, key status, and audience requirements are all outside the decoder&apos;s scope.
        </p>
        <p>
          If you are debugging your own application, use a test token with synthetic claims and
          compare the output to the server&apos;s verified authentication result. Never treat a
          decoded <code>sub</code> or role as proof that the person is who the token claims to
          represent. A production verifier must check an approved algorithm and trusted key,
          validate issuer and audience, apply expiration policy, and enforce resource-level
          authorization. Avoid sending live tokens to chat, screenshots, public issue trackers,
          or any service that is not approved to handle them.
        </p>
      </article>
    </div>
  );
}
