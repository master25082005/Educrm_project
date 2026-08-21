const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://mxnhqhswsehlbueyfdsx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14bmhxaHN3c2VobGJ1ZXlmZHN4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzI2NjQ1MiwiZXhwIjoyMDk4ODQyNDUyfQ.s8_Bm7F3rNmTP1Jav9eDAuOCIdv38BoNP-KQs7VhdyY';
const supabase = createClient(supabaseUrl, supabaseKey);

async function testInsert() {
  const dummyUsername = `TEST-${Date.now()}`;
  
  console.log('Testing baseline insert...');
  const { data: d1, error: e1 } = await supabase.from('students').insert({
    name: 'Test Student',
    username: dummyUsername,
    course: 'Short Course',
    batch: 'Short Batch',
    status: 'Active',
    phone: '12345',
    email: 'test@example.com',
    dob: '2000-01-01',
    gender: 'Male',
    city: 'City',
    pincode: '12345',
    state: 'State',
    country: 'Country',
    address: 'Address',
    fees_progress: 'Pending',
    referral_source: 'Website',
    contact_time: 'Morning',
    admission_date: '19/08/2026',
    notes: 'Test notes'
  }).select();

  if (e1) {
    console.error('Baseline failed:', e1.message);
  } else {
    console.log('Baseline succeeded! Inserted ID:', d1[0].id);
    await supabase.from('students').delete().eq('id', d1[0].id);
  }

  const fieldsToTest = [
    { key: 'phone', val: '+91 9876543210123456789' }, // 23 chars
    { key: 'status', val: 'ActiveSuspendedInactive' }, // 23 chars
    { key: 'gender', val: 'MaleFemaleTransgenderOther' }, // 26 chars
    { key: 'pincode', val: '123456789012345678901' }, // 21 chars
    { key: 'fees_progress', val: 'Installment 1 ($1,200)' }, // 22 chars
    { key: 'contact_time', val: 'Afternoon (12 PM - 4 PM)' } // 24 chars
  ];

  for (const field of fieldsToTest) {
    console.log(`\nTesting field [${field.key}] with value of length ${field.val.length}...`);
    const payload = {
      name: 'Test Student',
      username: `TEST-${Date.now()}`,
      course: 'Short Course',
      batch: 'Short Batch',
      status: 'Active',
      phone: '12345',
      email: `${Date.now()}@example.com`,
      dob: '2000-01-01',
      gender: 'Male',
      city: 'City',
      pincode: '12345',
      state: 'State',
      country: 'Country',
      address: 'Address',
      fees_progress: 'Pending',
      referral_source: 'Website',
      contact_time: 'Morning',
      admission_date: '19/08/2026',
      notes: 'Test notes'
    };
    
    payload[field.key] = field.val;
    
    const { data: d2, error: e2 } = await supabase.from('students').insert(payload).select();
    if (e2) {
      console.log(`-> FAILED with error: "${e2.message}"`);
    } else {
      console.log('-> SUCCEEDED (no length issue)');
      await supabase.from('students').delete().eq('id', d2[0].id);
    }
  }
}

testInsert().catch(console.error);
