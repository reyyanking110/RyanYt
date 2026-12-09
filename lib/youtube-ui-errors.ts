const messages: Record<string, string> = {
  authentication_required: 'Sign in to RyanYt before connecting YouTube.',
  origin_not_allowed: 'This request did not originate from the RyanYt site. Reload and try again.',
  supabase_not_configured: 'Supabase is not configured for this environment.',
  youtube_oauth_not_configured: 'Google OAuth server settings are incomplete. Check the OAuth setup guide.',
  oauth_failed: 'Google authorization did not complete. You can retry the connection.',
  access_denied: 'YouTube access was not granted. No channel was connected.',
  youtube_not_connected: 'There is no YouTube connection to disconnect.',
  disconnect_failed: 'The YouTube connection could not be removed. Please retry.',
}
export function youtubeErrorMessage(code?: string | null) {
  return code ? messages[code] || 'YouTube connection failed. Please try again.' : 'YouTube connection failed. Please try again.'
}
