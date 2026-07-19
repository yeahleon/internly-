const fs = require('fs');
const path = require('path');

const files = [
  'src/routes/internships.index.tsx',
  'src/routes/internships.$id.tsx',
  'src/routes/my.applications.tsx',
  'src/routes/my.offers.tsx',
  'src/routes/my.resume.tsx',
  'src/routes/my.certificates.tsx',
  'src/routes/recruiter.applications.tsx',
  'src/routes/recruiter.certificates.tsx',
  'src/routes/recruiter.new.tsx',
  'src/routes/recruiter.postings.tsx',
  'src/routes/admin.tsx',
  'src/routes/verify.tsx'
];

for (const file of files) {
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) continue;
  let content = fs.readFileSync(filePath, 'utf8');

  // Change import
  content = content.replace(
    /import { DashboardHeader } from "@\/components\/dashboard-header";/g,
    'import { DashboardLayout } from "@/components/dashboard-layout";'
  );

  // If the file conditionally renders DashboardHeader (like internships)
  if (content.includes('{user ? <DashboardHeader /> : <SiteHeader />}')) {
    // This is internships.index.tsx and internships.$id.tsx
    // For these, we'll manually fix them using multi_replace_file_content because they are tricky.
    console.log(`Skipping conditional file: ${file}`);
    continue;
  }

  // Find the pattern:
  // <div className="min-h-screen...">
  //   <DashboardHeader />
  //   ...content...
  // </div>
  const match = content.match(/<div[^>]*className="min-h-screen[^>]*>\s*<DashboardHeader \/>([\s\S]*?)<\/div>\s*$/m);
  if (match) {
    // wait, the closing </div> might not be the last thing if there are nested divs. 
    // It's safer to just replace:
    // `<div className="min-h-screen...">\n      <DashboardHeader />`
    // with `<DashboardLayout>`
    // And replace the LAST `</div>` in the file (or right before `);`) with `</DashboardLayout>`
    
    content = content.replace(/<div[^>]*className="min-h-screen[^>]*>\s*<DashboardHeader \/>/, '<DashboardLayout>');
    // Replace the final </div> that belongs to that div
    // We can do this by looking for the last </div> before the final `);` of the return statement
    const lastDivIdx = content.lastIndexOf('</div>');
    if (lastDivIdx !== -1) {
      content = content.substring(0, lastDivIdx) + '</DashboardLayout>' + content.substring(lastDivIdx + 6);
    }
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  } else {
    // Alternate match without min-h-screen?
    const match2 = content.match(/<DashboardHeader \/>/);
    if (match2) {
      content = content.replace(/<div[^>]*>\s*<DashboardHeader \/>/, '<DashboardLayout>');
      const lastDivIdx = content.lastIndexOf('</div>');
      if (lastDivIdx !== -1) {
        content = content.substring(0, lastDivIdx) + '</DashboardLayout>' + content.substring(lastDivIdx + 6);
      }
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated ${file} (fallback)`);
    } else {
      console.log(`Could not find DashboardHeader pattern in ${file}`);
    }
  }
}
