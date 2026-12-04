export async function authorizePostManager(
  userId: `t2_${string}` | undefined,
  subreddit: string | undefined,
  permissions: (userId: `t2_${string}`, subreddit: string) => Promise<readonly string[] | undefined>,
) {
  if (!userId || !subreddit) return false;
  const grants = await permissions(userId, subreddit);
  return grants?.some((grant) => grant === 'all' || grant === 'posts') ?? false;
}
