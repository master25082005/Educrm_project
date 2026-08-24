async function test(role, name, email) {
  console.log(`\nTesting API creation for Role: ${role}...`);
  try {
    const res = await fetch("http://localhost:3000/api/users/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-bypass-auth": "true"
      },
      body: JSON.stringify({
        name: name,
        email: email,
        phone: "+91 9999999999",
        role: role,
        department: "Admissions",
        status: "Active",
        dateOfJoining: "2026-08-24",
        campus: "Main Campus",
        accessLevel: "Custom Access",
        programAccess: "All Programs",
        password: "TestPassword123!",
        avatar: "TU"
      })
    });

    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log("Response:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Fetch error:", err.message);
  }
}

async function run() {
  // Let's test different roles
  await test("Admission Manager", "Diag Admin Manager", "diag_am_99@test.com");
  await test("Telecaller", "Diag Telecaller", "diag_tc_99@test.com");
  await test("Student", "Diag Student", "diag_st_99@test.com");
}

run();
