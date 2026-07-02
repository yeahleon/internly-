<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Internly — Certificate of Completion</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  :root{
    --ink:#0B1220;
    --blue:#2E5BFF;
    --blue-soft:#EEF2FF;
    --paper:#FBFAF7;
    --line:#D8DCE6;
    --muted:#5B6472;
  }
  *{box-sizing:border-box;}
  html,body{margin:0;padding:0;background:#EAEAE4;}
  body{
    font-family:'Inter',sans-serif;
    display:flex;
    align-items:flex-start;
    justify-content:center;
    padding:40px 16px;
  }

  .stage{
    display:flex;
    flex-direction:column;
    align-items:center;
    gap:18px;
  }

  /* ===== Certificate sheet: A4 landscape ratio ===== */
  .cert{
    position:relative;
    width:1123px;
    height:794px;
    background:var(--paper);
    box-shadow:0 30px 70px -20px rgba(11,18,32,.35), 0 0 0 1px rgba(11,18,32,.04);
    overflow:hidden;
    flex-shrink:0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* subtle paper grain via layered gradients */
  .cert::before{
    content:"";
    position:absolute; inset:0;
    background:
      radial-gradient(1200px 500px at 85% -10%, rgba(46,91,255,.06), transparent 60%),
      radial-gradient(900px 500px at -10% 110%, rgba(46,91,255,.05), transparent 60%);
    pointer-events:none;
  }

  /* outer + inner border frame */
  .frame-outer{
    position:absolute; inset:26px;
    border:1.5px solid var(--ink);
  }
  .frame-inner{
    position:absolute; inset:34px;
    border:1px solid var(--blue);
    opacity:.55;
  }

  /* sparkle mark, reused from the Internly logo */
  .spark {
    display: block;
  }
  .corner {
    position: absolute;
    width: 26px; height: 26px;
    opacity: .9;
  }
  .corner.tl { top: 52px; left: 52px; }
  .corner.tr { top: 52px; right: 52px; transform: scaleX(-1); }
  .corner.bl { bottom: 52px; left: 52px; transform: scaleY(-1); }
  .corner.br { bottom: 52px; right: 52px; transform: scale(-1,-1); }

  .watermark {
    position: absolute;
    right: -70px; bottom: -90px;
    width: 520px; height: 520px;
    opacity: .05;
    transform: rotate(8deg);
    pointer-events: none;
  }

  .content{
    position:relative;
    height:100%;
    display:flex;
    flex-direction:column;
    align-items:center;
    padding:78px 100px 56px;
    text-align:center;
  }

  .logo-row{
    display:flex;
    align-items:center;
    gap:10px;
    margin-bottom:34px;
  }
  .logo-row .spark{ width:22px; height:22px; }
  .logo-text{
    font-family:'Inter',sans-serif;
    font-weight:800;
    font-size:22px;
    letter-spacing:-0.5px;
    color:var(--ink);
  }
  .logo-text span{ color:var(--blue); }

  .eyebrow{
    font-family:'Inter',sans-serif;
    font-weight:600;
    font-size:12px;
    letter-spacing:5px;
    color:var(--blue);
    text-transform:uppercase;
    margin-bottom:14px;
  }

  h1.title{
    font-family:'Fraunces',serif;
    font-weight:500;
    font-optical-sizing:auto;
    font-size:44px;
    letter-spacing:-0.5px;
    color:var(--ink);
    margin:0 0 26px;
  }

  .lead{
    font-family:'Inter',sans-serif;
    font-size:15px;
    color:var(--muted);
    margin:0 0 6px;
  }

  .recipient{
    font-family:'Fraunces',serif;
    font-style:italic;
    font-weight:500;
    font-size:46px;
    color:var(--ink);
    margin:8px 0 4px;
    line-height:1.15;
  }

  .recipient-rule{
    width:340px;
    height:1px;
    background:var(--line);
    margin:6px 0 28px;
  }

  .body-copy{
    font-family:'Inter',sans-serif;
    font-size:15.5px;
    line-height:1.8;
    color:#33394A;
    max-width:660px;
    margin:0 0 6px;
    display: block !important;
    text-align: center;
  }
  .body-copy .cert-hl{
    color:var(--ink);
    font-weight:600;
    display: inline !important;
  }
  .body-copy .cert-hl-blue{
    color:var(--blue);
    font-weight:600;
    display: inline !important;
  }

  .meta-row{
    display:flex;
    gap:36px;
    margin-top:22px;
    font-family:'Inter',sans-serif;
    font-size:13px;
    color:var(--muted);
  }
  .meta-row b{ color:var(--ink); font-weight:600; }
  .meta-divider{ width:1px; background:var(--line); }

  .spacer{ flex:1; }

  .sign-section{
    width:100%;
    display:flex;
    justify-content:space-between;
    align-items:flex-end;
    padding-top:10px;
    margin-top:auto;
  }

  .sign-section--single{
    justify-content:flex-end;
    gap:36px;
    align-items:flex-end;
    position:relative;
  }

  .seal-img{
    width:104px;
    height:104px;
    object-fit:contain;
    flex-shrink:0;
    transform:rotate(-9deg) translateY(-46px);
    filter:drop-shadow(0 6px 10px rgba(46,91,255,.18));
  }

  .sign-block{
    width:230px;
    text-align:center;
  }
  .sign-name{
    font-family:'Fraunces',serif;
    font-style:italic;
    font-size:22px;
    color:var(--ink);
    margin-bottom:6px;
  }
  .sign-line{
    border-top:1px solid var(--ink);
    padding-top:8px;
  }
  .sign-role{
    font-family:'Inter',sans-serif;
    font-size:11.5px;
    letter-spacing:1px;
    text-transform:uppercase;
    color:var(--muted);
  }

  .cert-id{
    position:absolute;
    left:56px;
    bottom:34px;
    font-family:'Inter',sans-serif;
    font-size:10.5px;
    color:#9AA1AC;
    letter-spacing:.5px;
  }
  .verify-url{
    position:absolute;
    right:56px;
    bottom:34px;
    font-family:'Inter',sans-serif;
    font-size:10.5px;
    color:#9AA1AC;
    letter-spacing:.5px;
  }

  @media print{
    body{ background:#fff; padding:0; }
    .cert{ box-shadow:none; }
    @page{ size: A4 landscape; margin:0; }
  }
</style>
</head>
<body>
<div class="stage">

  <div class="cert" id="cert">
    <div class="frame-outer"></div>
    <div class="frame-inner"></div>

    <!-- corner sparkles -->
    <svg class="corner tl" viewBox="0 0 24 24" fill="none"><path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="#2E5BFF"/></svg>
    <svg class="corner tr" viewBox="0 0 24 24" fill="none"><path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="#2E5BFF"/></svg>
    <svg class="corner bl" viewBox="0 0 24 24" fill="none"><path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="#2E5BFF"/></svg>
    <svg class="corner br" viewBox="0 0 24 24" fill="none"><path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="#2E5BFF"/></svg>

    <!-- watermark -->
    <svg class="watermark" viewBox="0 0 24 24" fill="none"><path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="#0B1220"/></svg>

    <div class="content">

      <div class="logo-row">
        <svg class="spark" viewBox="0 0 24 24" fill="none"><path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="#2E5BFF"/></svg>
        <div class="logo-text">intern<span>ly.</span></div>
      </div>

      <div class="eyebrow">Internly</div>
      <h1 class="title">Certificate of Completion</h1>

      <p class="lead">This certifies that</p>
      <div class="recipient">{{RECIPIENT_NAME}}</div>
      <div class="recipient-rule"></div>

      <p class="body-copy">
        has successfully completed a <span class="cert-hl">{{DURATION}}</span> internship
        with Internly as <span class="cert-hl-blue">{{ROLE}}</span>, contributing to
        real projects with consistency, initiative, and professionalism from
        <span class="cert-hl">{{START_DATE}}</span> to <span class="cert-hl">{{END_DATE}}</span>.
      </p>

      <div class="meta-row">
        <div><b>Department</b> &nbsp; {{TEAM_NAME}}</div>
        <div class="meta-divider"></div>
        <div><b>Location</b> &nbsp; {{LOCATION}}</div>
        <div class="meta-divider"></div>
        <div><b>Issued</b> &nbsp; {{ISSUE_DATE}}</div>
      </div>

      <div class="spacer"></div>

      <div class="sign-section sign-section--single">
        <!-- Exact Seal Image from base64 -->
        <img class="seal-img" src="data:image/png;base64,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 footpath is generated
    const outputPath = path.join(OUTPUT_DIR, `${certId}.pdf`);
    await page.pdf({
      path: outputPath,
      format: 'A4',
      landscape: true,
      printBackground: true,
      margin: { top: 0, bottom: 0, left: 0, right: 0 },
    });

    await browser.close();

    console.log(`Certificate generated: ${outputPath}`);
    console.log(`Certificate ID: ${certId}`);
    return { outputPath, certId };
  } catch (error) {
    console.error('Error generating certificate:', error);
    throw error;
  }
}

// Example local generation if run directly
if (require.main === module) {
  generateCertificate({
    recipientName: 'Ananya Sharma',
    duration: '12-week',
    role: 'Frontend Engineering Intern',
    startDate: 'April 1, 2026',
    endDate: 'June 24, 2026',
    teamName: 'Product Engineering',
    location: 'Remote',
    signatoryName: 'Rohan Mehta',
  })
  .then(() => console.log('Generation completed successfully.'))
  .catch(console.error);
}

module.exports = { generateCertificate };
