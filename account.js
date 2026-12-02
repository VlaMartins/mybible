import { supabaseUrl, supabasePublishableKey } from './config.js';
export const configured = Boolean(supabaseUrl && supabasePublishableKey);
let client;
export async function connect() {
 if (!configured) return null;
 const {createClient} = await import('https://esm.sh/@supabase/supabase-js@2.89.0');
 client = createClient(supabaseUrl,supabasePublishableKey);
 const {data,error} = await client.auth.getSession();
 if (error) throw error;
 return data.session?.user ?? null;
}
export async function login() {
 if (!client) throw new Error('O login com Google ainda não está disponível.');
 const {error} = await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:new URL('.',location.href).href,queryParams:{prompt:'select_account'}}});
 if(error) throw error;
}
export async function logout() {
 const {error} = await client.auth.signOut();
 if(error) throw error;
}
async function result(request) {
 const {data,error} = await request;
 if(error) throw error;
 return data;
}
export const listThemes = () => result(client.from('themes').select('id,name,saved(id,passage_id,reference,note)').order('created_at'));
export const profile = user => result(client.from('profiles').upsert({id:user.id,name:user.user_metadata.full_name??null,email:user.email??null,photo:user.user_metadata.avatar_url??null}));
export async function getRole(userId) {
 const row=await result(client.from('user_roles').select('role').eq('user_id',userId).maybeSingle());
 return row?.role??'user';
}
export const createTheme = (userId,name) => result(client.from('themes').insert({user_id:userId,name}).select('id').single());
export const renameTheme = (id,name) => result(client.from('themes').update({name}).eq('id',id));
export const deleteTheme = id => result(client.from('themes').delete().eq('id',id));
export const removePassage = id => result(client.from('saved').delete().eq('id',id));
export const updateNote = (id,note) => result(client.from('saved').update({note}).eq('id',id));
export const listAnnotations = () => result(client.from('annotations').select('id,book_id,book_name,chapter,verse,content,created_at,updated_at').order('updated_at',{ascending:false}));
export const createAnnotation = row => result(client.from('annotations').insert(row).select('id').single());
export const updateAnnotation = (id,row) => result(client.from('annotations').update(row).eq('id',id));
export const savePassage = rows => result(client.from('saved').upsert(rows,{onConflict:'theme_id,passage_id',ignoreDuplicates:true}));
