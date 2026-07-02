import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://dawizxcspyecqslezpmi.supabase.co";
const supabaseKey = "sb_publishable_nAYO70Y5s6Zh-jOkVn9_QA_5DJ03OjG";

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log("Supabase Client Initialized.");

  console.log("\n--- Querying Applications ---");
  const { data: apps, error: appsErr } = await supabase
    .from("applications")
    .select("id, student_id, internship_id, status");
  if (appsErr) console.error("Error fetching applications:", appsErr);
  else console.log(apps);

  console.log("\n--- Querying Offer Letters ---");
  const { data: offers, error: offersErr } = await supabase
    .from("offer_letters")
    .select("id, student_id, recruiter_id, position, status, company_name");
  if (offersErr) console.error("Error fetching offer letters:", offersErr);
  else console.log(offers);
}

run();
