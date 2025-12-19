// Configuration for Anchor deep linking
export const ANCHOR_CONFIG = {
  // Your app name (shown in Anchor)
  appName: 'AgeOfSwords',
  
  // Deep link scheme - MUST match AndroidManifest.xml
  scheme: 'ageofswords',
  
  // Callback path
  callbackPath: 'auth/callback',
};

// Generate the full callback URL that Anchor will use
export const getCallbackUrl = (): string => {
  return `${ANCHOR_CONFIG.scheme}://${ANCHOR_CONFIG.callbackPath}`;
};

// Generate the ESR deep link for opening Anchor
export const getAnchorDeepLink = (esrPayload: string): string => {
  // If encoded URI already starts with "esr://", return as-is
  if (esrPayload.startsWith('esr://')) {
    return esrPayload;
  }

  // Otherwise, correctly prefix it
  return `esr://${esrPayload}`;
};
