javascript:(function(){
  const plRows=[...document.querySelectorAll('table.footable tbody tr')]
    .filter(r=>r.cells.length>=6 && r.cells[0].textContent.trim()==='PL');

  if(!plRows.length){
    alert('No PL records found');
    return;
  }

  const lastRow=plRows[plRows.length-1];

  let used=0;

  plRows.forEach(r=>{
    used += parseFloat(r.cells[3].textContent.trim()) || 0;
  });

  const month = lastRow.cells[1].textContent.trim();
  const earned = parseFloat(lastRow.cells[4].textContent.trim()) || 0;
  const balance = parseFloat(lastRow.cells[5].textContent.trim()) || 0;

  // If Dec earned is still 0, assume 2.5 will be credited after month closure
  const projectedCredit =
    month.startsWith('Dec') && earned === 0 ? 2.5 : 0;

  const projectedBalance = balance + projectedCredit;

  const carryForward = Math.min(projectedBalance,15);
  const lapse = Math.max(0,projectedBalance - 15);
  const buffer = Math.max(0,15 - projectedBalance);

  document.getElementById('pl-dashboard')?.remove();

  const div=document.createElement('div');
  div.id='pl-dashboard';

  div.style.cssText=`
    position:fixed;
    top:20px;
    right:20px;
    z-index:999999;
    width:320px;
    background:#fff;
    border-radius:12px;
    box-shadow:0 4px 20px rgba(0,0,0,.25);
    border:2px solid #0d6efd;
    font-family:Segoe UI,Arial,sans-serif;
    overflow:hidden;
  `;

  div.innerHTML=`
    <div style="
      background:#0d6efd;
      color:#fff;
      padding:12px 15px;
      font-size:18px;
      font-weight:700;">
      📅 PL Dashboard
    </div>

    <div style="padding:15px;line-height:1.8;">
      <div><b>Leaves Used:</b> ${used.toFixed(2)} days</div>
      <div><b>Current Balance:</b> ${balance.toFixed(2)} days</div>
      <div><b>Expected Dec Credit:</b> ${projectedCredit.toFixed(2)} days</div>

      <hr>

      <div><b>Projected Year-End:</b> ${projectedBalance.toFixed(2)} days</div>
      <div><b>Carry Forward:</b> ${carryForward.toFixed(2)} days</div>

      <div>
        <b>Projected Lapse:</b>
        <span style="
          color:${lapse>0?'#dc3545':'#198754'};
          font-weight:700;">
          ${lapse.toFixed(2)} days
        </span>
      </div>

      ${
        lapse === 0
        ? `<div><b>Buffer Before Lapse:</b> ${buffer.toFixed(2)} days</div>`
        : ''
      }

      <div style="
        margin-top:10px;
        font-size:11px;
        color:#666;">
        Assumes Dec credit of 2.5 days will be posted after month closure if Dec Earned = 0.
      </div>
    </div>

    <div style="padding:0 15px 15px;text-align:right;">
      <button onclick="document.getElementById('pl-dashboard').remove()">
        Close
      </button>
    </div>
  `;

  document.body.appendChild(div);
})();
