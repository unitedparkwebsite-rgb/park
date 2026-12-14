import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import readline from "readline";

// Read environment variables from .env.local
const envPath = path.resolve(process.cwd(), ".env.local");
let envConfig = {};
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [key, ...values] = trimmed.split("=");
    if (key && values.length > 0) {
      envConfig[key.trim()] = values.join("=").trim();
    }
  }
}

const supabaseUrl = envConfig.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = envConfig.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error("Error: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Helper for interactive masked input so passwords never appear in shell history or process arguments
function promptHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const stdin = process.openStdin();
    process.stdout.write(question);

    const onData = (char) => {
      char = char + "";
      switch (char) {
        case "\n":
        case "\r":
        case "\u0004":
          stdin.removeListener("data", onData);
          break;
        default:
          process.stdout.write("\x1B[2K\x1B[200D" + question + "*".repeat(rl.line.length));
          break;
      }
    };

    process.stdin.on("data", onData);

    rl.question("", (answer) => {
      process.stdin.removeListener("data", onData);
      rl.close();
      resolve(answer.trim());
    });
  });
}

function promptRegular(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  console.log("\n=======================================================");
  console.log("UNITED PARK GROUP — Secure Admin User Provisioning CLI");
  console.log("=======================================================\n");

  const args = process.argv.slice(2);
  let email = args[0];
  let password = process.env.ADMIN_PASSWORD;
  let fullName = args[1];
  let role = args[2] || "admin";

  if (!email) {
    email = await promptRegular("Enter Admin Email (e.g. name@park.com.sa): ");
  }

  if (!email || !email.includes("@")) {
    console.error("Error: A valid email address is required.");
    process.exit(1);
  }

  if (!password) {
    password = await promptHidden("Enter Admin Password (hidden input): ");
    console.log();
  }

  if (!password || password.length < 8) {
    console.error("Error: Password must be at least 8 characters long.");
    process.exit(1);
  }

  if (!fullName) {
    fullName = (await promptRegular("Enter Full Name [مسؤول النظام]: ")) || "مسؤول النظام — بارك المتحدة";
  }

  if (!role || !["super_admin", "admin", "viewer"].includes(role)) {
    role = (await promptRegular("Enter Role (super_admin, admin, viewer) [admin]: ")) || "admin";
  }

  console.log(`\n[Processing] Authenticating with Supabase and creating user: ${email}...`);

  // 1. Check if user already exists in auth.users
  const { data: usersData, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    console.error("Error listing users:", listError.message);
    process.exit(1);
  }

  let user = usersData.users.find((u) => u.email === email);

  if (!user) {
    console.log("Creating user in Supabase Auth...");
    const { data: createData, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (createError) {
      console.error("Error creating auth user:", createError.message);
      process.exit(1);
    }
    user = createData.user;
    console.log(`✓ Auth user created successfully! (UUID: ${user.id})`);
  } else {
    console.log(`✓ User exists in Supabase Auth. (UUID: ${user.id})`);
    if (password) {
      const { error: updateErr } = await supabase.auth.admin.updateUserById(user.id, { password });
      if (updateErr) {
        console.error("Warning: Could not update password:", updateErr.message);
      } else {
        console.log("✓ Password updated securely.");
      }
    }
  }

  // 2. Insert/Update record in public.admin_users
  console.log("Updating role and status in public.admin_users...");
  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .upsert({
      id: user.id,
      email,
      full_name: fullName,
      role,
      is_active: true,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (adminError) {
    console.error("Error updating public.admin_users:", adminError.message);
    process.exit(1);
  }

  console.log("\n=======================================================");
  console.log("✓ Admin User Provisioned Successfully!");
  console.log(`Email:     ${adminRecord.email}`);
  console.log(`Full Name: ${adminRecord.full_name}`);
  console.log(`Role:      ${adminRecord.role}`);
  console.log(`Status:    ${adminRecord.is_active ? "Active" : "Inactive"}`);
  console.log("=======================================================\n");
}

main().catch(console.error);
