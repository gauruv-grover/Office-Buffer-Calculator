(function () {

    const plRows = [...document.querySelectorAll('table.footable tbody tr')]
        .filter(r =>
            r.cells.length >= 6 &&
            r.cells[0].textContent.trim() === 'PL'
        );

    if (!plRows.length) {
        alert('No PL records found');
        return;
    }

    let totalEarned = 0;
    let totalUsed = 0;

    const carryForward =
        parseFloat(plRows[0].cells[2].textContent.trim()) || 0;

    plRows.forEach(row => {
        totalEarned += parseFloat(row.cells[4].textContent.trim()) || 0;
        totalUsed += parseFloat(row.cells[3].textContent.trim()) || 0;
    });

    const lastRow = plRows[plRows.length - 1];

    const month =
        lastRow.cells[1].textContent.trim();

    const currentBalance =
        parseFloat(lastRow.cells[5].textContent.trim()) || 0;

    const decEarned =
        parseFloat(lastRow.cells[4].textContent.trim()) || 0;

    // Project December credit if not yet posted
    const projectedCredit =
        month.startsWith('Dec') && decEarned === 0 ? 2.5 : 0;

    const projectedEarned =
        totalEarned + projectedCredit;

    const projectedBalance =
        currentBalance + projectedCredit;

    // Policy:
    // Carry-forward never lapses.
    // Only earned leave above 15 days lapses.
    const netEarnedRemaining =
    Math.max(0, projectedEarned - totalUsed);
    
    // Total balance that can be carried forward
    const carryForwardEligible =
        Math.min(projectedBalance, 15);
    
    // Lapse only happens if the final balance exceeds 15
    const lapse =
        Math.max(0, projectedBalance - 15);
    
    const protectedEarned =
        netEarnedRemaining - lapse;
  
    document.getElementById('pl-dashboard')?.remove();

    const div = document.createElement('div');
    div.id = 'pl-dashboard';

    div.style.cssText = `
        position:fixed;
        top:20px;
        right:20px;
        z-index:999999;
        width:340px;
        background:#fff;
        border-radius:14px;
        border:2px solid #0d6efd;
        box-shadow:0 8px 25px rgba(0,0,0,.25);
        font-family:'Segoe UI',Arial,sans-serif;
        overflow:hidden;
    `;

    div.innerHTML = `
        <div style="
            background:#0d6efd;
            color:#fff;
            padding:14px;
            font-size:18px;
            font-weight:700;">
            📅 PL Lapse Dashboard
        </div>

        <div style="padding:16px;line-height:1.9;">

            <div><b>Carry Forward:</b> ${carryForward.toFixed(2)} days</div>

            <div><b>Earned This Year:</b> ${projectedEarned.toFixed(2)} days</div>
            
            <div><b>Used This Year:</b> ${totalUsed.toFixed(2)} days</div>
            
            <div><b>Earned Leave Remaining:</b> ${netEarnedRemaining.toFixed(2)} days</div>
            
            <div><b>Protected Earned:</b> ${protectedEarned.toFixed(2)} days</div>

            <hr style="margin:10px 0;">

            <div><b>Current Balance:</b> ${projectedBalance.toFixed(2)} days</div>

            <div>
                <b>Projected Lapse:</b>
                <span style="
                    color:${lapse > 0 ? '#dc3545' : '#198754'};
                    font-weight:700;">
                    ${lapse.toFixed(2)} days
                </span>
            </div>

            <div style="
                margin-top:10px;
                padding:8px;
                border-radius:8px;
                background:${lapse > 0 ? '#fff3cd' : '#d1e7dd'};
                color:${lapse > 0 ? '#856404' : '#0f5132'};
                font-size:12px;
                line-height:1.5;">
                ${
                    lapse > 0
                        ? `⚠️ Based on policy, ${lapse.toFixed(2)} days earned during the current year are projected to lapse.`
                        : `✅ No leave is currently projected to lapse.`
                }
            </div>

            <div style="
                margin-top:10px;
                font-size:11px;
                color:#666;">
                Assumes December will receive a 2.5-day credit if the Dec earned value is still 0.00.
            </div>

        </div>

        <div style="
            padding:0 16px 16px;
            text-align:right;">
            <button style="
                padding:6px 12px;
                border:1px solid #ccc;
                border-radius:6px;
                cursor:pointer;"
                onclick="document.getElementById('pl-dashboard').remove()">
                Close
            </button>
        </div>
    `;

    document.body.appendChild(div);

})();
