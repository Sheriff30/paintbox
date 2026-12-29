// Loaded once something is asked of the database: the page itself never waits for Supabase.
export const database = async () => (await import('@api/config/SupabaseClient')).supabase;

let entering: Promise<void> | null = null;

const enter = async () => {
  const { auth } = await database();
  const { data } = await auth.getSession();
  if (data.session) return;
  const { error } = await auth.signInAnonymously();
  if (error) throw error;
};

/**
 * The database, as somebody. A visitor without an account becomes a guest on the spot, and keeps everything if they
 * sign up later. Several questions at once share one way in, so they never make several guests.
 */
export const asSomebody = async () => {
  entering ??= enter().finally(() => {
    entering = null;
  });
  await entering;
  return database();
};
