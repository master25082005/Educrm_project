const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w_]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = match[2] || '';
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    env[match[1]] = value.trim();
  }
});

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function inspectAnnouncements() {
  const { data, error } = await supabase.from('announcements').select('*').limit(5);
  console.log('ANNOUNCEMENTS COUNT:', data?.length, 'error:', error?.message);
  if (data && data.length > 0) {
    console.log('Sample announcement keys:', Object.keys(data[0]));
    console.log('Sample row:', data[0]);
  }
}

inspectAnnouncements();
