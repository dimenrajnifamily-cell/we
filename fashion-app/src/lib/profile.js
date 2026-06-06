import { supabase } from './supabase';

/** Fetch the current user's profile */
export async function fetchProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  if (error) throw error;
  return data;
}

/** Update profile fields */
export async function updateProfile({ fullName, phone, avatarUrl }) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const updates = {};
  if (fullName  !== undefined) updates.full_name  = fullName;
  if (phone     !== undefined) updates.phone      = phone;
  if (avatarUrl !== undefined) updates.avatar_url = avatarUrl;
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Upload avatar image and update profile */
export async function uploadAvatar(file) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const ext  = file.name.split('.').pop();
  const path = `${user.id}/avatar.${ext}`;
  const { error: upErr } = await supabase.storage
    .from('avatars')
    .upload(path, file, { upsert: true });
  if (upErr) throw upErr;
  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  return updateProfile({ avatarUrl: data.publicUrl });
}
