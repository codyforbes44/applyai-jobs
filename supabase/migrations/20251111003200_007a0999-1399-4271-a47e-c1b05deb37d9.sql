-- Allow anonymous users to view conversations with anonymous_user_id
CREATE POLICY "Anyone can view conversations with anonymous_user_id"
  ON voice_conversations FOR SELECT
  USING (
    (auth.uid() = user_id) 
    OR 
    (anonymous_user_id IS NOT NULL)
  );

-- Allow anonymous users to insert with their anonymous_user_id
CREATE POLICY "Anonymous users can insert own conversations"
  ON voice_conversations FOR INSERT
  WITH CHECK (
    (user_id IS NULL AND anonymous_user_id IS NOT NULL)
    OR 
    (auth.uid() = user_id)
  );

-- Allow updates for records with anonymous_user_id set
CREATE POLICY "Anonymous conversations can be updated"
  ON voice_conversations FOR UPDATE
  USING (anonymous_user_id IS NOT NULL OR auth.uid() = user_id);