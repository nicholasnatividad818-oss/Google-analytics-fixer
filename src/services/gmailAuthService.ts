import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
  type User
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/gmail.send');
provider.addScope('https://www.googleapis.com/auth/gmail.readonly');

let isSigningIn = false;
// MUST be cached in memory only (never localStorage/sessionStorage)
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Token not in memory; trigger user interaction or wait for signin
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: unknown) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

/**
 * Creates RFC 2822 base64url encoded raw email string
 */
function createRawEmail(to: string, subject: string, htmlBody: string): string {
  const boundary = `__boundary_${Date.now()}__`;
  const emailLines = [
    `To: ${to}`,
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 7bit',
    '',
    'Instinct Ink Identity - Google Analytics Audit & Tag Health Report',
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset=utf-8',
    'Content-Transfer-Encoding: 7bit',
    '',
    htmlBody,
    '',
    `--${boundary}--`
  ];

  const email = emailLines.join('\r\n');
  const encoded = btoa(unescape(encodeURIComponent(email)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return encoded;
}

export interface SentEmailRecord {
  id: string;
  to: string;
  subject: string;
  sentAt: string;
  snippet: string;
}

/**
 * Sends an email using the Gmail API
 */
export async function sendEmailViaGmail(
  to: string,
  subject: string,
  htmlContent: string
): Promise<{ id: string; threadId: string }> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('No active Gmail access token. Please sign in with Google first.');
  }

  const raw = createRawEmail(to, subject, htmlContent);

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ raw })
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(
      errorData.error?.message || `Gmail API error (${res.status}): Failed to dispatch message.`
    );
  }

  return await res.json();
}

/**
 * Fetches recent audit emails sent from this account
 */
export async function fetchRecentAuditEmails(): Promise<SentEmailRecord[]> {
  const token = await getAccessToken();
  if (!token) return [];

  try {
    const listRes = await fetch(
      'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5&q=subject:(Instinct%20Ink%20Identity)',
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    if (!listRes.ok) return [];
    const listData = await listRes.json();
    if (!listData.messages || !Array.isArray(listData.messages)) return [];

    const details: SentEmailRecord[] = [];
    for (const msg of listData.messages.slice(0, 3)) {
      const msgRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=To&metadataHeaders=Date`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (msgRes.ok) {
        const item = await msgRes.json();
        const headers = item.payload?.headers || [];
        const subject = headers.find((h: { name: string; value: string }) => h.name.toLowerCase() === 'subject')?.value || 'Analytics Report';
        const to = headers.find((h: { name: string; value: string }) => h.name.toLowerCase() === 'to')?.value || 'nicholasnatividad818@gmail.com';
        const date = headers.find((h: { name: string; value: string }) => h.name.toLowerCase() === 'date')?.value || new Date().toISOString();
        details.push({
          id: item.id,
          to,
          subject,
          sentAt: date,
          snippet: item.snippet || ''
        });
      }
    }
    return details;
  } catch (err) {
    console.warn('Could not fetch email history:', err);
    return [];
  }
}
