import { useRef, useState, useEffect } from "react";

const offerLetterStyles = `
  .offer-letter-sheet {
    position: relative;
    width: 794px;
    height: 1123px;
    background: #FBFAF7;
    padding: 45px 50px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
    color: #33394A;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    text-align: left;
  }

  .offer-letter-sheet.offer-pdf-mode {
    height: auto !important;
    min-height: 1123px !important;
    overflow: visible !important;
  }
  
  .letter-header {
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center !important;
    padding-bottom: 16px !important;
    border-bottom: 1px solid #e2e8f0 !important;
    margin-bottom: 16px !important;
  }
  
  .logo-row {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 10px !important;
    margin-bottom: 12px !important;
  }
  
  .logo-row .spark { 
    width: 20px !important; 
    height: 20px !important; 
    display: inline-block !important;
  }
  
  .logo-text {
    font-family: 'Inter', sans-serif !important;
    font-weight: 800 !important;
    font-size: 22px !important;
    letter-spacing: -0.5px !important;
    color: #0B1220 !important;
    display: inline-block !important;
    white-space: nowrap !important;
  }
  
  .logo-text span {
    color: #2E5BFF !important;
    display: inline !important;
  }
  
  .logo-eyebrow {
    font-family: 'Inter', sans-serif;
    font-weight: 600;
    font-size: 11px;
    letter-spacing: 4px;
    color: #2E5BFF;
    text-transform: uppercase;
    margin: 4px 0 0;
  }
  
  .logo-sub {
    font-family: 'Inter', sans-serif;
    font-size: 10px;
    color: #5B6472;
    margin-top: 4px;
  }
  
  .letter-body {
    display: flex !important;
    flex-direction: column !important;
    gap: 12px !important;
    font-size: 13px !important;
    line-height: 1.62 !important;
    color: #33394A !important;
    text-align: left !important;
    font-family: 'Inter', sans-serif !important;
  }
  
  .date-line {
    color: #0B1220 !important;
    font-weight: 600 !important;
  }
  
  .recipient-block {
    display: flex !important;
    flex-direction: column !important;
    gap: 2px !important;
    font-size: 12.5px !important;
    color: #5B6472 !important;
  }
  
  .recipient-name {
    font-size: 14px !important;
    font-weight: 700 !important;
    color: #0B1220 !important;
    margin: 0 !important;
  }
  
  .salutation {
    font-weight: 700 !important;
    color: #0B1220 !important;
    margin: 0 !important;
  }
  
  .letter-body .cert-hl {
    color: #0B1220 !important;
    font-weight: 700 !important;
    display: inline !important;
  }
  
  .letter-body .cert-hl-blue {
    color: #2E5BFF !important;
    font-weight: 700 !important;
    display: inline !important;
  }
  
  .terms-list {
    display: flex !important;
    flex-direction: column !important;
    gap: 4px !important;
    padding-left: 20px !important;
    margin: 2px 0 !important;
    list-style: none !important;
  }
  
  .terms-list li {
    color: #33394A !important;
    font-size: 13px !important;
  }
  
  .terms-list li span {
    font-weight: 700 !important;
    color: #0B1220 !important;
    display: inline !important;
  }
  
  .terms-list li span.blue {
    color: #2E5BFF !important;
    display: inline !important;
  }
  
  .manager-box {
    margin-top: 8px !important;
    padding-top: 8px !important;
    border-top: 1px solid rgba(226, 232, 240, 0.8) !important;
  }
  
  .manager-title {
    font-size: 11px !important;
    font-weight: 700 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.05em !important;
    color: #5B6472 !important;
    margin-bottom: 4px !important;
  }
  
  .manager-message {
    white-space: pre-line !important;
    padding: 10px 14px !important;
    background-color: rgba(248, 250, 252, 0.6) !important;
    border: 1px solid rgba(226, 232, 240, 0.7) !important;
    border-radius: 8px !important;
    font-style: italic !important;
    color: #33394A !important;
    font-size: 12px !important;
    line-height: 1.45 !important;
    margin: 0 !important;
  }
  
  .letter-footer {
    width: 100%;
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid #e2e8f0;
  }
  
  .sign-section {
    display: flex !important;
    flex-direction: row !important;
    justify-content: space-between !important;
    align-items: flex-end !important;
    position: relative !important;
    padding-bottom: 4px !important;
  }
  
  .sign-seal-left {
    display: flex !important;
    flex-direction: row !important;
    align-items: flex-end !important;
    gap: 24px !important;
  }
  
  .seal-img {
    width: 80px !important;
    height: 80px !important;
    object-fit: contain !important;
    flex-shrink: 0 !important;
    transform: rotate(-9deg) translateY(4px) !important;
    filter: drop-shadow(0 3px 6px rgba(46,91,255,.12)) !important;
  }
  
  .sign-block {
    width: 200px !important;
    text-align: left !important;
  }
  
  .sign-title {
    font-size: 13px !important;
    color: #5B6472 !important;
    margin-bottom: 2px !important;
    margin-top: 0 !important;
  }
  
  .signature-svg-wrap {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    height: 40px !important;
    color: #0B1220 !important;
    opacity: 0.85 !important;
    margin-bottom: 4px !important;
  }
  
  .sign-name {
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: #0B1220 !important;
    margin-top: 2px !important;
    line-height: 1.2 !important;
  }
  
  .sign-line {
    width: 150px !important;
    border-top: 1px solid #cbd5e1 !important;
    margin-top: 4px !important;
  }
  
  .sign-label {
    font-size: 9px !important;
    font-weight: 700 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.05em !important;
    color: #5B6472 !important;
    margin-top: 2px !important;
  }
  
  .security-block {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-end !important;
    gap: 4px !important;
    font-size: 8.5px !important;
    color: #5B6472 !important;
  }
  
  .security-block span.value {
    font-family: monospace !important;
    color: #0B1220 !important;
    text-transform: none !important;
  }
  
  .certified-badge {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    gap: 4px !important;
    color: #059669 !important;
    background-color: #ecfdf5 !important;
    border: 1px solid #d1fae5 !important;
    border-radius: 4px !important;
    padding: 2px 6px !important;
  }
  
  .certified-dot {
    width: 5px !important;
    height: 5px !important;
    border-radius: 50% !important;
    background-color: #10b981 !important;
  }
  
  .verification-note {
    text-align: center !important;
    font-size: 9px !important;
    font-weight: 600 !important;
    color: #5B6472 !important;
    border-top: 1px solid #f1f5f9 !important;
    padding-top: 8px !important;
    margin-top: 10px !important;
  }
`;

export function OfferLetterView({ offer, id, isPdfDownload = false }: { offer: any; id?: string; isPdfDownload?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (isPdfDownload) return;
    const handleResize = () => {
      if (containerRef.current) {
        const width = containerRef.current.getBoundingClientRect().width;
        setScale(width / 794);
      }
    };

    handleResize();

    let observer: ResizeObserver | null = null;
    if (containerRef.current) {
      observer = new ResizeObserver(handleResize);
      observer.observe(containerRef.current);
    }

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (observer) observer.disconnect();
    };
  }, [isPdfDownload]);

  const formattedStartDate = new Date(offer.start_date).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  const formattedEndDate = new Date(offer.end_date).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  const formattedIssueDate = new Date(offer.issued_at).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  const renderLetterContent = (suffix: string) => (
    <div className={`offer-letter-sheet${suffix === "pdf" ? " offer-pdf-mode" : ""}`} id={`offer-sheet-${suffix}`}>
      {/* Letterhead Header Section */}
      <div className="letter-header">
        {/* Internly Logo and Name */}
        <div className="logo-row">
          <svg className="spark" viewBox="0 0 24 24" fill="none" width="22" height="22">
            <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" fill="#2E5BFF" />
          </svg>
          <div className="logo-text">
            intern<span>ly.</span>
          </div>
        </div>
        <p className="logo-eyebrow">
          An Education Venture
        </p>
        <p className="logo-sub">
          Noida Sec - 62, UP · verify at internly.vercel.app
        </p>
      </div>

      {/* Letter Core Content Block */}
      <div className="letter-body">
        {/* Date line */}
        <div className="date-line">
          {formattedIssueDate}
        </div>

        {/* Recipient Details */}
        <div className="recipient-block">
          <p className="recipient-name">{offer.student_name}</p>
          <p>Candidate ID: {offer.student_id ? offer.student_id.slice(0, 8).toUpperCase() : "STUDENT-MEMBER"}</p>
          <p>Internly Verified Member</p>
        </div>

        {/* Salutation */}
        <p className="salutation">
          Dear {offer.student_name},
        </p>

        {/* Paragraph 1 */}
        <p>
          On behalf of <span className="cert-hl">{offer.company_name}</span>, we are pleased to offer you the position of <span className="cert-hl-blue">{offer.position}</span>. We were highly impressed by your qualifications and potential, and we are excited to extend this invitation to join the team.
        </p>

        {/* Paragraph 2 - Terms Intro */}
        <p>
          Your internship terms and compensation package include the following:
        </p>

        {/* bulleted terms block */}
        <ul className="terms-list">
          <li>• Position Role: <span>{offer.position}</span></li>
          <li>• Hiring Organization: <span>{offer.company_name}</span></li>
          <li>• Commencement Date: <span>{formattedStartDate}</span></li>
          <li>• Conclusion Date: <span>{formattedEndDate}</span></li>
          <li>• Compensation Stipend: <span className="blue">{offer.stipend || "Academic Credit / Unpaid"}</span> per month</li>
          <li>• Internship Location: <span>{offer.location || "Remote"}</span></li>
        </ul>

        {/* Standard Professional Clauses */}
        <p>
          During this program, you will contribute directly to engineering initiatives and feature deliverables at <span className="cert-hl">{offer.company_name}</span>. You will work alongside senior mentors and product leaders to acquire industry-grade project exposure.
        </p>

        <p>
          This offer is contingent upon your agreement to maintain strict confidentiality regarding all proprietary software tools, system keys, and business datasets accessed during your work.
        </p>

        {/* Custom Recruiter Body Appendix */}
        {offer.letter_body && (
          <div className="manager-box">
            <p className="manager-title">Hiring Manager Message:</p>
            <p className="manager-message">
              "{offer.letter_body}"
            </p>
          </div>
        )}

        {/* Closing text */}
        <p>
          We look forward to welcoming you to the team. Please reach out if you have any questions.
        </p>
      </div>

      {/* Signatures & Verification Footer */}
      <div className="letter-footer">
        <div className="sign-section">
          {/* Left side: Seal and Signature block side-by-side */}
          <div className="sign-seal-left">
            <img className="seal-img" src="/seal.png" alt="Seal" />
            
            <div className="sign-block">
              <p className="sign-title">Sincerely,</p>
              {/* Handwritten signature SVG */}
              <div className="signature-svg-wrap">
                <svg viewBox="0 0 100 40" width="112" height="40" style={{ display: "inline-block" }}>
                  <path 
                    d="M10,25 C20,10 40,5 50,20 C60,35 25,38 35,20 C45,2 75,5 90,15" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                  />
                  <path 
                    d="M30,15 C45,18 60,18 75,15" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="1.5" 
                    strokeLinecap="round" 
                  />
                </svg>
              </div>
              <div className="sign-line" />
              <div className="sign-name">
                {offer.company_name} Team
              </div>
              <div className="sign-label">
                Authorized Signatory
              </div>
            </div>
          </div>

          {/* Right side: Security verification details */}
          <div className="security-block">
            <div>
              HASH CODE: <span className="value">{offer.verification_hash || "OFR-SIGN-HASH"}</span>
            </div>
            <div className="certified-badge">
              <span className="certified-dot" /> SECURE CERTIFIED
            </div>
          </div>
        </div>

        {/* Bottom Verification notes */}
        <div className="verification-note">
          Verify authenticity at /verify using code {offer.offer_code}
        </div>
      </div>
    </div>
  );

  if (isPdfDownload) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: offerLetterStyles }} />
        {renderLetterContent("pdf")}
      </>
    );
  }

  return (
    <div className="bg-slate-100 flex justify-center items-start print:bg-white print:p-0 w-full rounded-lg shadow-inner">
      <style dangerouslySetInnerHTML={{ __html: offerLetterStyles }} />
      {/* Screen container: scaled down to fit width, but full scrollable height */}
      <div 
        ref={containerRef}
        className="relative w-full no-print bg-slate-100 flex items-start justify-center"
        style={{
          height: `${1123 * scale}px`,
          overflow: "hidden",
        }}
      >
        <div 
          className="offer-letter-container"
          style={{
            position: "absolute",
            left: "50%",
            top: "0",
            transform: `translate(-50%, 0) scale(${scale})`,
            transformOrigin: "top center",
            width: "794px",
            height: "1123px",
          }}
        >
          {renderLetterContent("screen")}
        </div>
      </div>

      {/* Print-only container: full resolution (1:1) */}
      <div className="hidden print:block">
        {renderLetterContent("print")}
      </div>
    </div>
  );
}
