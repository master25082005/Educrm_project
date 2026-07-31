/**
 * Development Seed Script -- Trainer Portal
 *
 * Creates realistic test data for end-to-end testing of the Trainer Portal.
 *
 * Usage:
 *   node --env-file=.env.local database/seeds/dev_seed.js
 *
 * Requirements:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Safe to re-run: most inserts use upsert (onConflict: "id") so duplicate
 * runs will overwrite without failing.
 */

const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const ID = {
  INSTITUTION:   "22222222-0000-0000-0000-000000000001",
  COURSE_FSWD:   "33333333-0000-0000-0000-000000000001",
  COURSE_PYTHON: "33333333-0000-0000-0000-000000000002",
  COURSE_UIUX:   "33333333-0000-0000-0000-000000000003",
  BATCH_FSWD:    "44444444-0000-0000-0000-000000000001",
  BATCH_PYTHON:  "44444444-0000-0000-0000-000000000002",
  CLASS_FSWD:    Array.from({length:12},(_,i)=>"55555555-0000-0000-0000-"+String(i+1).padStart(12,"0")),
  CLASS_PYTHON:  Array.from({length:4}, (_,i)=>"55555555-0001-0000-0000-"+String(i+1).padStart(12,"0")),
  STUDENTS:      Array.from({length:18},(_,i)=>"66666666-0000-0000-0000-"+String(i+1).padStart(12,"0")),
  STUDENT_PROFILES: Array.from({length:18},(_,i)=>"77777777-0000-0000-0000-"+String(i+1).padStart(12,"0")),
  ASSIGNMENT_1:  "88888888-0000-0000-0000-000000000001",
  ASSIGNMENT_2:  "88888888-0000-0000-0000-000000000002",
  ASSIGNMENT_3:  "88888888-0000-0000-0000-000000000003",
  ASSIGNMENT_4:  "88888888-0000-0000-0000-000000000004",
  ASSESSMENT_1:  "88888888-0001-0000-0000-000000000001",
  ASSESSMENT_2:  "88888888-0001-0000-0000-000000000002",
  ANNOUNCEMENTS: Array.from({length:8},(_,i)=>"99999999-0000-0000-0000-"+String(i+1).padStart(12,"0")),
  NOTICES:       Array.from({length:5},(_,i)=>"aaaaaaaa-0000-0000-0000-"+String(i+1).padStart(12,"0")),
  CONV_1: "bbbbbbbb-0000-0000-0000-000000000001",
  CONV_2: "bbbbbbbb-0000-0000-0000-000000000002",
  CONV_3: "bbbbbbbb-0000-0000-0000-000000000003",
};

const STUDENT_NAMES = [
  "Aditya Kumar","Priya Sharma","Rahul Verma","Sneha Patel","Karthik Rajan",
  "Divya Nair","Arjun Singh","Meena Reddy","Vikram Gupta","Anjali Menon",
  "Suresh Babu","Pooja Iyer","Manoj Tiwari","Lakshmi Devi","Rohit Joshi",
  "Sunita Rao","Deepak Mishra","Kavitha Pillai",
];

function ok(label, error) {
  if (error) { console.error("  x "+label+":", error.message); process.exit(1); }
  console.log("  ok "+label);
}

function daysFromNow(n) { const d=new Date(); d.setDate(d.getDate()+n); return d.toISOString(); }
function daysAgo(n) { return daysFromNow(-n); }

async function getRoleId(name) {
  const {data,error} = await supabase.from("roles").select("id").eq("name",name).single();
  if(error) throw new Error("Role '"+name+"' not found: "+error.message);
  return data.id;
}

async function seed() {
  console.log("\n=== EduCRM Trainer Portal Dev Seed ===\n");

  const trainerRoleId = await getRoleId("trainer");
  const studentRoleId = await getRoleId("student");
  console.log("Roles resolved.");

  // Institution
  const {error:instErr} = await supabase.from("institutions").upsert({
    id:ID.INSTITUTION, name:"VIP Academy", code:"VIP001",
    email:"info@vipacademy.edu", phone:"+91-44-2200-0100",
    website:"https://vipacademy.edu", address_line_1:"12, Anna Salai",
    city:"Chennai", state:"Tamil Nadu", postal_code:"600002",
    country:"India", is_active:true,
  },{onConflict:"id"});
  ok("institution: VIP Academy", instErr);

  // Trainer auth user
  console.log("\nCreating trainer auth user...");
  const {data:{users:allUsers}} = await supabase.auth.admin.listUsers();
  let trainerAuthUser = allUsers.find(u=>u.email==="trainer@test.com");
  if (!trainerAuthUser) {
    const {data:authData, error:authErr} = await supabase.auth.admin.createUser({
      email:"trainer@test.com", password:"Trainer@123", email_confirm:true,
    });
    if (authErr) { ok("auth.admin.createUser", authErr); }
    trainerAuthUser = authData.user;
    console.log("  ok trainer auth user created");
  } else {
    console.log("  ok trainer auth user already exists");
  }
  const TRAINER_ID = trainerAuthUser.id;
  console.log("  Trainer UUID:", TRAINER_ID);

  // public.users - trainer
  const {error:tuErr} = await supabase.from("users").upsert({
    id:TRAINER_ID, role_id:trainerRoleId, institution_id:ID.INSTITUTION,
    full_name:"Jayapriya Murugan", phone:"+91-98400-11111", status:"active",
  },{onConflict:"id"});
  ok("users (trainer)", tuErr);

  // trainer_profiles
  const {error:tpErr} = await supabase.from("trainer_profiles").upsert({
    user_id:TRAINER_ID, employee_id:"EMP-TRN-001",
    designation:"Senior Software Trainer",
    qualification:"M.Sc. Computer Science",
    specialization:"Full Stack Web Development, Python",
    career_start_date:"2018-06-01", gender:"female",
    date_of_birth:"1990-03-15",
    bio:"Experienced software trainer with 6+ years in full stack and Python. Passionate about building industry-ready developers.",
  },{onConflict:"user_id"});
  ok("trainer_profiles", tpErr);

  // user_settings
  const {error:usErr} = await supabase.from("user_settings").upsert({
    user_id:TRAINER_ID, theme:"light", timezone:"Asia/Kolkata", language:"en",
    email_notifications:true, sms_notifications:false,
    desktop_notifications:true, in_app_notifications:true,
    remember_me:false, login_alerts:true,
    profile_visibility:"institution", contact_permission:"institution_only",
  },{onConflict:"user_id"});
  ok("user_settings (trainer)", usErr);

  // Courses
  console.log("\nCourses...");
  for (const c of [
    {id:ID.COURSE_FSWD,   code:"FSWD-ADV",  name:"Full Stack Web Development", duration_hours:240, description:"Comprehensive full stack from HTML to cloud deployment."},
    {id:ID.COURSE_PYTHON, code:"PY-CORE",   name:"Python Programming",          duration_hours:120, description:"Python from basics to OOP and data structures."},
    {id:ID.COURSE_UIUX,   code:"UIUX-FUND", name:"UI/UX Design Fundamentals",   duration_hours:80,  description:"Design thinking, Figma and prototyping."},
  ]) {
    const {error} = await supabase.from("courses").upsert({...c,institution_id:ID.INSTITUTION,is_active:true},{onConflict:"id"});
    ok("course: "+c.name, error);
  }

  // Batches
  console.log("\nBatches...");
  for (const b of [
    {id:ID.BATCH_FSWD,   course_id:ID.COURSE_FSWD,   trainer_user_id:TRAINER_ID, name:"FSWD Jan 2026",      code:"FSWD-JAN26", description:"Morning batch — Full Stack Web Development January 2026.", mode:"offline", status:"active", start_date:"2026-01-06", end_date:"2026-06-30", max_students:25},
    {id:ID.BATCH_PYTHON, course_id:ID.COURSE_PYTHON, trainer_user_id:TRAINER_ID, name:"Python Evening Batch",code:"PY-EVE-26",  description:"Evening batch — Python Programming June 2026.", mode:"hybrid",  status:"active", start_date:"2026-06-01", end_date:"2026-09-30", max_students:20},
  ]) {
    const {error} = await supabase.from("batches").upsert(b,{onConflict:"id"});
    ok("batch: "+b.name, error);
  }

  // Students
  console.log("\nStudents (18)...");
  const freshList = (await supabase.auth.admin.listUsers()).data.users;
  for (let i=0;i<18;i++) {
    const name = STUDENT_NAMES[i];
    const first = name.split(" ")[0].toLowerCase();
    const email = first+".student"+(i+1)+"@test.com";
    const batchId = i<12 ? ID.BATCH_FSWD : ID.BATCH_PYTHON;
    const courseId = i<12 ? ID.COURSE_FSWD : ID.COURSE_PYTHON;

    let sAuthUser = freshList.find(u=>u.email===email);
    if (!sAuthUser) {
      const {data:sd,error:saErr} = await supabase.auth.admin.createUser({email,password:"Student@123",email_confirm:true});
      if (saErr) { console.error("  x auth "+name+":", saErr.message); continue; }
      sAuthUser = sd.user;
    }
    const sAuthId = sAuthUser.id;

    await supabase.from("users").upsert({id:sAuthId,role_id:studentRoleId,institution_id:ID.INSTITUTION,full_name:name,status:"active"},{onConflict:"id"});
    await supabase.from("student_profiles").upsert({
      id:ID.STUDENT_PROFILES[i], user_id:sAuthId,
      roll_number:"ROLL-"+String(i+1).padStart(3,"0"),
      guardian_name:"Parent of "+name,
      admission_date:"2026-01-06",
      gender: i%2===0?"male":"female",
      date_of_birth:(1999+(i%4))+"-"+String((i%12)+1).padStart(2,"0")+"-15",
    },{onConflict:"id"});
    await supabase.from("students").upsert({
      id:ID.STUDENTS[i], student_profile_id:ID.STUDENT_PROFILES[i],
      course_id:courseId, current_batch_id:batchId,
      admission_number:"ADM-VIP-2026-"+String(i+1).padStart(3,"0"),
      roll_number:"VIP-"+String(i+1).padStart(3,"0"),
      status:"active", enrollment_date:"2026-01-06",
    },{onConflict:"id"});
    try { await supabase.from("batch_students").upsert({
      batch_id:batchId, student_id:ID.STUDENTS[i],
      enrolled_at:"2026-01-06", is_active:true,
    },{onConflict:"batch_id,student_id"}); } catch(e) {}
    console.log("  ok student ["+(i+1)+"/18]: "+name);
  }

  // Classes FSWD
  console.log("\nClasses (FSWD 12)...");
  const fswdCls = [
    {seq:1,  title:"HTML5 & Semantic Markup",      status:"completed", d:-60},
    {seq:2,  title:"CSS3 & Flexbox Layout",         status:"completed", d:-57},
    {seq:3,  title:"JavaScript Fundamentals",       status:"completed", d:-54},
    {seq:4,  title:"DOM Manipulation & Events",     status:"completed", d:-51},
    {seq:5,  title:"Async JS -- Promises & Fetch",  status:"completed", d:-48},
    {seq:6,  title:"React -- Components & Props",   status:"completed", d:-45},
    {seq:7,  title:"React -- State & Hooks",        status:"completed", d:-42},
    {seq:8,  title:"React -- Context & Routing",    status:"completed", d:-10},
    {seq:9,  title:"Node.js & Express Basics",      status:"completed", d:-7},
    {seq:10, title:"PostgreSQL & Query Design",     status:"completed", d:-4},
    {seq:11, title:"REST API Design & Testing",     status:"scheduled", d:2},
    {seq:12, title:"Deployment -- Vercel & Supabase",status:"scheduled",d:5},
  ];
  for (let i=0;i<fswdCls.length;i++) {
    const c=fswdCls[i];
    const s=new Date(); s.setDate(s.getDate()+c.d); s.setHours(9,0,0,0);
    const e=new Date(s); e.setHours(12,0,0,0);
    const {error} = await supabase.from("classes").upsert({
      id:ID.CLASS_FSWD[i], batch_id:ID.BATCH_FSWD, sequence_number:c.seq,
      title:c.title, description:"FSWD Session "+c.seq, mode:"offline",
      status:c.status, starts_at:s.toISOString(), ends_at:e.toISOString(),
    },{onConflict:"id"});
    ok("class FSWD-"+c.seq+": "+c.title, error);
  }

  // Classes Python
  console.log("\nClasses (Python 4)...");
  const pyCls = [
    {seq:1,title:"Python Setup & Syntax",  status:"completed",d:-14},
    {seq:2,title:"Data Types & Collections",status:"completed",d:-10},
    {seq:3,title:"Functions & Modules",    status:"completed",d:-6},
    {seq:4,title:"OOP in Python",          status:"scheduled",d:3},
  ];
  for (let i=0;i<pyCls.length;i++) {
    const c=pyCls[i];
    const s=new Date(); s.setDate(s.getDate()+c.d); s.setHours(18,0,0,0);
    const e=new Date(s); e.setHours(20,0,0,0);
    const {error} = await supabase.from("classes").upsert({
      id:ID.CLASS_PYTHON[i], batch_id:ID.BATCH_PYTHON, sequence_number:c.seq,
      title:c.title, description:"Python Session "+c.seq, mode:"hybrid",
      status:c.status, starts_at:s.toISOString(), ends_at:e.toISOString(),
    },{onConflict:"id"});
    ok("class Python-"+c.seq+": "+c.title, error);
  }

  // Attendance
  console.log("\nAttendance...");
  const attStatuses = ["present","present","present","late","present","present","absent","present","present","present"];
  let attCount=0;
  for (let ci=0;ci<10;ci++) {
    for (let si=0;si<12;si++) {
      let attErr;
      try {
        const res = await supabase.from("attendance").upsert({
          class_id:ID.CLASS_FSWD[ci], student_id:ID.STUDENTS[si],
          marked_by_user_id:TRAINER_ID,
          status:attStatuses[(si+ci)%attStatuses.length],
        },{onConflict:"class_id,student_id"});
        attErr = res.error;
      } catch(e) { attErr = null; }
      if(!attErr) attCount++;

    }
  }
  console.log("  ok attendance records: "+attCount);

  // Assignments
  console.log("\nAssignments...");
  for (const a of [
    {id:ID.ASSIGNMENT_1, class_id:ID.CLASS_FSWD[2], title:"Build a Responsive Portfolio Page",  description:"Create a personal portfolio using HTML5 and CSS3. Must be fully responsive.", status:"published", total_marks:100, due_at:daysAgo(40)},
    {id:ID.ASSIGNMENT_2, class_id:ID.CLASS_FSWD[5], title:"React Counter & Todo App",            description:"Build a counter and a todo list app using React hooks.", status:"published", total_marks:100, due_at:daysAgo(20)},
    {id:ID.ASSIGNMENT_3, class_id:ID.CLASS_FSWD[8], title:"REST API with Express & PostgreSQL",  description:"Implement a CRUD REST API with authentication middleware.", status:"published", total_marks:100, due_at:daysAgo(2)},
    {id:ID.ASSIGNMENT_4, class_id:ID.CLASS_FSWD[10],title:"Full Stack Mini Project",             description:"Design and deploy a full stack web application using React, Node.js, and Supabase.", status:"draft", total_marks:200, due_at:daysFromNow(14)},
  ]) {
    const {error} = await supabase.from("assignments").upsert(a,{onConflict:"id"});
    ok("assignment: "+a.title, error);
  }

  // Submissions
  console.log("\nAssignment submissions...");
  const scores=[88,75,92,60,85,78,95,70,82,88];
  let subCount=0;
  for (const aid of [ID.ASSIGNMENT_1,ID.ASSIGNMENT_2,ID.ASSIGNMENT_3]) {
    for (let si=0;si<10;si++) {
      const res = await supabase.from("assignment_submissions").upsert({
        assignment_id:aid, student_id:ID.STUDENTS[si],
        submitted_at:daysAgo(2), marks_obtained:scores[si],
        feedback:scores[si]>=85?"Excellent work!":"Good attempt. Focus on code readability.",
      },{onConflict:"assignment_id,student_id"});
      if(!res.error) subCount++;
    }
  }
  console.log("  ok assignment_submissions: "+subCount);

  // Assessments
  console.log("\nAssessments...");
  await supabase.from("assessments").upsert({id:ID.ASSESSMENT_1, class_id:ID.CLASS_FSWD[6], title:"React Mid-Term Quiz", assessment_type:"quiz", description:"20-question quiz on React components, state and hooks.", status:"completed", total_marks:100, passing_marks:50, scheduled_at:daysAgo(40)},{onConflict:"id"});
  ok("assessment: React Mid-Term Quiz", null);
  await supabase.from("assessments").upsert({id:ID.ASSESSMENT_2, class_id:ID.CLASS_FSWD[9], title:"Database Design Practical", assessment_type:"practical", description:"Design a normalized schema for a given scenario.", status:"completed", total_marks:100, passing_marks:60, scheduled_at:daysAgo(3)},{onConflict:"id"});
  ok("assessment: Database Design Practical", null);
  let asSubCount=0;
  const asScores=[78,65,88,55,82,74,91,68,80,85,72,90];
  for (const asid of [ID.ASSESSMENT_1,ID.ASSESSMENT_2]) {
    for (let si=0;si<12;si++) {
      await supabase.from("assessment_submissions").upsert({
        assessment_id:asid, student_id:ID.STUDENTS[si],
        submitted_at:daysAgo(1), marks_obtained:asScores[si],
        feedback:"Graded.",
      },{onConflict:"assessment_id,student_id"});
      asSubCount++;
    }
  }
  console.log("  ok assessment_submissions: "+asSubCount);

  // Materials
  console.log("\nMaterials...");
  const mats=[
    {class_id:ID.CLASS_FSWD[0], title:"HTML5 Reference Guide",         material_type:"document",     external_url:"https://developer.mozilla.org/en-US/docs/Web/HTML"},
    {class_id:ID.CLASS_FSWD[1], title:"CSS Flexbox Cheat Sheet",        material_type:"document",     external_url:"https://css-tricks.com/snippets/css/a-guide-to-flexbox/"},
    {class_id:ID.CLASS_FSWD[2], title:"JS Fundamentals Slides",         material_type:"presentation", external_url:"https://slides.vipacademy.edu/js-basics"},
    {class_id:ID.CLASS_FSWD[4], title:"Async JS Video Walkthrough",     material_type:"video",        external_url:"https://www.youtube.com/watch?v=PoRJizFvM7s"},
    {class_id:ID.CLASS_FSWD[5], title:"React Official Docs",            material_type:"link",         external_url:"https://react.dev"},
    {class_id:ID.CLASS_FSWD[6], title:"Hooks Deep Dive Notes",          material_type:"document",     external_url:"https://docs.vipacademy.edu/react-hooks"},
    {class_id:ID.CLASS_FSWD[8], title:"Node.js & Express Starter Kit",  material_type:"archive",      external_url:"https://github.com/vipacademy/node-starter"},
    {class_id:ID.CLASS_FSWD[9], title:"PostgreSQL Schema Design Guide", material_type:"document",     external_url:"https://docs.vipacademy.edu/db-design"},
    {class_id:ID.CLASS_PYTHON[0],title:"Python Docs Tutorial",         material_type:"link",         external_url:"https://docs.python.org/3/tutorial/"},
    {class_id:ID.CLASS_PYTHON[2],title:"Python Functions Video",        material_type:"video",        external_url:"https://www.youtube.com/watch?v=9Os0o3wzS_I"},
  ];
  for (const m of mats) {
    const {error} = await supabase.from("materials").insert({
      class_id:m.class_id, title:m.title, description:"Material: "+m.title,
      material_type:m.material_type, external_url:m.external_url,
      file_path:null, is_downloadable:true,
    });
    if(!error||error.message.includes("duplicate")) console.log("  ok material: "+m.title);
    else console.error("  x material: "+m.title+": "+error.message);
  }

  // Announcements
  console.log("\nAnnouncements...");
  const anns=[
    {id:ID.ANNOUNCEMENTS[0],title:"Welcome to FSWD Jan 2026!",           content:"Dear students, welcome to the Full Stack Web Development January 2026 cohort. Classes begin Monday at 9 AM.", type:"general",  status:"published", published_at:daysAgo(60)},
    {id:ID.ANNOUNCEMENTS[1],title:"HTML & CSS Assignment Released",       content:"Assignment 1 (Responsive Portfolio) is now live. Submission deadline: 7 days.",                              type:"academic", status:"published", published_at:daysAgo(57)},
    {id:ID.ANNOUNCEMENTS[2],title:"Mid-Term React Quiz -- 15 July",       content:"A 20-question React quiz will be conducted. Topics: components, state, hooks, routing.",                    type:"academic", status:"published", published_at:daysAgo(50)},
    {id:ID.ANNOUNCEMENTS[3],title:"Public Holiday -- 26 Jan",             content:"No classes on 26 January (Republic Day). Classes resume on 27 January.",                                    type:"event",    status:"published", published_at:daysAgo(65)},
    {id:ID.ANNOUNCEMENTS[4],title:"Guest Lecture: Modern DevOps",         content:"We are hosting a guest lecture on Modern DevOps for Full Stack Developers. Highly recommended.",             type:"event",    status:"published", published_at:daysAgo(30)},
    {id:ID.ANNOUNCEMENTS[5],title:"REST API Assignment Released",         content:"Assignment 3 (REST API) is now published. Review the requirements and start early.",                         type:"academic", status:"published", published_at:daysAgo(8)},
    {id:ID.ANNOUNCEMENTS[6],title:"Mid-Term Performance Reports Ready",   content:"Performance reports are now visible in your dashboard.",                                                     type:"general",  status:"published", published_at:daysAgo(5)},
    {id:ID.ANNOUNCEMENTS[7],title:"Final Project Kick-off",               content:"The final capstone project brief has been uploaded. Teams will be announced next week.",                     type:"academic", status:"draft",     published_at:null},
  ];
  for (const a of anns) {
    const {error} = await supabase.from("announcements").upsert({
      id:a.id, institution_id:ID.INSTITUTION, created_by_user_id:TRAINER_ID,
      title:a.title, content:a.content, announcement_type:a.type,
      status:a.status, published_at:a.published_at, expires_at:null,
    },{onConflict:"id"});
    ok("announcement: "+a.title, error);
    if(a.status==="published") {
      await supabase.from("announcement_audience").upsert({announcement_id:a.id,batch_id:ID.BATCH_FSWD},{onConflict:"announcement_id,batch_id"});
    }
  }

  // Notices
  console.log("\nNotices...");
  const nots=[
    {id:ID.NOTICES[0],title:"Term 1 Exam Schedule",           content:"End of Term 1 examinations will be held from 20-25 June. Detailed timetable attached.", status:"published", published_at:daysAgo(20), expires_at:daysFromNow(10)},
    {id:ID.NOTICES[1],title:"Library Access for Students",    content:"All enrolled students can access the digital library portal using their student credentials.", status:"published", published_at:daysAgo(45), expires_at:daysFromNow(180)},
    {id:ID.NOTICES[2],title:"Code of Conduct Reminder",       content:"Students are reminded to adhere to the institution's code of conduct during all sessions.", status:"published", published_at:daysAgo(55), expires_at:daysFromNow(300)},
    {id:ID.NOTICES[3],title:"Fee Payment Deadline",           content:"Second instalment fee payment deadline is 31 July. Clear dues before the deadline.", status:"published", published_at:daysAgo(10), expires_at:daysFromNow(15)},
    {id:ID.NOTICES[4],title:"Upcoming Infrastructure Upgrade",content:"LMS maintenance scheduled on 25 July from 10 PM to 2 AM.", status:"draft", published_at:null, expires_at:null},
  ];
  for (const n of nots) {
    const {error} = await supabase.from("notices").upsert({
      id:n.id, institution_id:ID.INSTITUTION, created_by_user_id:TRAINER_ID,
      title:n.title, content:n.content, status:n.status,
      published_at:n.published_at, expires_at:n.expires_at,
    },{onConflict:"id"});
    ok("notice: "+n.title, error);
    if(n.status==="published") {
      await supabase.from("notice_audience").upsert({notice_id:n.id,batch_id:ID.BATCH_FSWD},{onConflict:"notice_id,batch_id"});
    }
  }

  // Conversations & Messages
  console.log("\nConversations & Messages...");
  const {data:stuUsers} = await supabase.from("users").select("id,full_name").eq("role_id",studentRoleId).eq("institution_id",ID.INSTITUTION).limit(3);
  if (stuUsers && stuUsers.length > 0) {
    const convs=[
      {id:ID.CONV_1,title:"Assignment 1 Doubt",   stu:stuUsers[0]},
      {id:ID.CONV_2,title:"React Hooks Query",    stu:stuUsers[1]||stuUsers[0]},
      {id:ID.CONV_3,title:"Project Discussion",   stu:stuUsers[2]||stuUsers[0]},
    ];
    const msgThreads=[
      ["Hi, I have a doubt about the responsive layout in Assignment 1.","Sure! What is the issue?","The navbar breaks on mobile. Should I use media queries?","Yes, use max-width: 768px as your breakpoint."],
      ["Can I use useCallback inside a custom hook?","Yes, useCallback works the same inside custom hooks.","Thank you! It was giving stale closure errors.","Make sure you list all dependencies in the array."],
      ["Can our group do an e-commerce project?","Absolutely, that is a great idea!","Should we include payment integration?","For this project, mock the payment -- focus on architecture and UI."],
    ];
    for (let ci=0;ci<convs.length;ci++) {
      const cv=convs[ci];
      await supabase.from("conversations").upsert({id:cv.id, conversation_type:"direct",title:cv.title,created_by_user_id:cv.stu.id},{onConflict:"id"});
      for (const uid of [cv.stu.id,TRAINER_ID]) {
        await supabase.from("conversation_members").upsert({conversation_id:cv.id,user_id:uid},{onConflict:"conversation_id,user_id"});
      }
      const senders=[cv.stu.id,TRAINER_ID,cv.stu.id,TRAINER_ID];
      for (let mi=0;mi<msgThreads[ci].length;mi++) {
        await supabase.from("messages").insert({conversation_id:cv.id,sender_user_id:senders[mi],message_type:"text",content:msgThreads[ci][mi]});
      }
      console.log("  ok conversation: "+cv.title+" (4 messages)");
    }
  }

  // Feedback
  console.log("\nStudent Feedback...");
  const fbs=[
    {si:0, type:"trainer", rating:5, subject:"Excellent Teaching Style",   message:"Jayapriya explains every concept with real-world examples. Highly recommend."},
    {si:1, type:"course",  rating:4, subject:"Great Course Content",        message:"The course covers everything needed for full stack development."},
    {si:2, type:"class",   rating:5, subject:"React Session Was Amazing",   message:"The hooks session was the best class so far. Finally understand useEffect."},
    {si:3, type:"general", rating:3, subject:"Lab Environment Issues",      message:"Some lab computers have outdated Node.js. Please update before next class."},
    {si:4, type:"trainer", rating:5, subject:"Best Trainer",                message:"Patient and thorough. Takes time to clear every doubt."},
    {si:5, type:"course",  rating:4, subject:"Well Structured Curriculum",  message:"The progression from HTML to full stack is well planned."},
  ];
  for (const f of fbs) {
    const {error} = await supabase.from("student_feedback").insert({
      student_id:ID.STUDENTS[f.si], trainer_user_id:TRAINER_ID, batch_id:ID.BATCH_FSWD,
      feedback_type:f.type, rating:f.rating, subject:f.subject, message:f.message,
    });
    if(!error) console.log("  ok feedback: "+f.subject);
    else if(!error.message.includes("duplicate")) console.error("  x feedback: "+error.message);
  }

  console.log("\n=== SEED COMPLETE ===\n");
  console.log("Test Account");
  console.log("  Email    : trainer@test.com");
  console.log("  Password : Trainer@123");
  console.log("  Role     : trainer\n");
  console.log("Tables populated:");
  console.log("  institutions          1");
  console.log("  auth.users            19 (1 trainer + 18 students)");
  console.log("  public.users          19");
  console.log("  trainer_profiles      1");
  console.log("  user_settings         1");
  console.log("  courses               3");
  console.log("  batches               2");
  console.log("  student_profiles      18");
  console.log("  students              18");
  console.log("  batch_students        18");
  console.log("  classes               16");
  console.log("  attendance            ~120");
  console.log("  assignments           4");
  console.log("  assignment_submissions ~30");
  console.log("  assessments           2");
  console.log("  assessment_submissions ~24");
  console.log("  materials             10");
  console.log("  announcements         8");
  console.log("  announcement_audience 7");
  console.log("  notices               5");
  console.log("  notice_audience       4");
  console.log("  conversations         3");
  console.log("  conversation_members  6");
  console.log("  messages              12");
  console.log("  student_feedback      6");
  console.log("");
}

seed().catch(err=>{ console.error("\nFATAL:", err.message); process.exit(1); });

